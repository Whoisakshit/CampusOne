package com.metamorph_x.uams.controller;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.metamorph_x.uams.dto.AnalyticsDashboardResponse;
import com.metamorph_x.uams.dto.AttendanceShortageDto;
import com.metamorph_x.uams.dto.CoursePassPercentageDto;
import com.metamorph_x.uams.dto.FeeCollectionSummaryDto;
import com.metamorph_x.uams.service.EmailNotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Slf4j
public class AnalyticsController {

    private final JdbcTemplate jdbcTemplate;
    private final EmailNotificationService emailService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'REGISTRAR')")
    public ResponseEntity<AnalyticsDashboardResponse> getAnalyticsDashboard() {
        List<CoursePassPercentageDto> passRates = new ArrayList<>();
        try {
            String sqlPass = "SELECT course_code, course_title, semester_name, total_students_graded, " +
                    "passed_students, failed_students, pass_percentage FROM v_course_pass_percentage LIMIT 20";
            passRates = jdbcTemplate.query(sqlPass, (rs, i) -> CoursePassPercentageDto.builder()
                    .courseCode(rs.getString("course_code"))
                    .courseTitle(rs.getString("course_title"))
                    .semesterName(rs.getString("semester_name"))
                    .totalStudents(rs.getLong("total_students_graded"))
                    .passedStudents(rs.getLong("passed_students"))
                    .failedStudents(rs.getLong("failed_students"))
                    .passPercentage(rs.getDouble("pass_percentage"))
                    .build());
        } catch (Exception e) {
            log.warn("Could not query v_course_pass_percentage: {}", e.getMessage());
        }

        List<AttendanceShortageDto> shortages = getAttendanceShortagesInternal();

        List<FeeCollectionSummaryDto> feeSummaries = new ArrayList<>();
        try {
            String sqlFees = "SELECT semester_name, total_fee_records, total_billed, total_collected, " +
                    "total_outstanding, paid_count, unpaid_count FROM v_fee_collection_summary";
            feeSummaries = jdbcTemplate.query(sqlFees, (rs, i) -> FeeCollectionSummaryDto.builder()
                    .semesterName(rs.getString("semester_name"))
                    .totalRecords(rs.getLong("total_fee_records"))
                    .totalBilled(rs.getBigDecimal("total_billed") != null ? rs.getBigDecimal("total_billed") : BigDecimal.ZERO)
                    .totalCollected(rs.getBigDecimal("total_collected") != null ? rs.getBigDecimal("total_collected") : BigDecimal.ZERO)
                    .totalOutstanding(rs.getBigDecimal("total_outstanding") != null ? rs.getBigDecimal("total_outstanding") : BigDecimal.ZERO)
                    .paidCount(rs.getLong("paid_count"))
                    .unpaidCount(rs.getLong("unpaid_count"))
                    .build());
        } catch (Exception e) {
            log.warn("Could not query v_fee_collection_summary: {}", e.getMessage());
        }

        double overallPass = passRates.stream()
                .mapToDouble(CoursePassPercentageDto::getPassPercentage)
                .average()
                .orElse(85.0);

        return ResponseEntity.ok(AnalyticsDashboardResponse.builder()
                .coursePassRates(passRates)
                .attendanceShortages(shortages)
                .feeSummaries(feeSummaries)
                .totalShortageStudents(shortages.size())
                .overallPassRate(Math.round(overallPass * 100.0) / 100.0)
                .build());
    }

    @GetMapping("/attendance-shortage")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'REGISTRAR')")
    public ResponseEntity<List<AttendanceShortageDto>> getAttendanceShortages() {
        return ResponseEntity.ok(getAttendanceShortagesInternal());
    }

    @PostMapping("/send-attendance-alerts")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<Map<String, Object>> sendAttendanceAlerts() {
        List<AttendanceShortageDto> shortages = getAttendanceShortagesInternal();
        int sentCount = 0;
        for (AttendanceShortageDto item : shortages) {
            if (item.getStudentEmail() != null && !item.getStudentEmail().isBlank()) {
                emailService.sendAttendanceWarning(
                        item.getStudentEmail(),
                        item.getStudentName(),
                        item.getCourseCode(),
                        item.getAttendancePercentage(),
                        item.getClassesNeededFor75()
                );
                sentCount++;
            }
        }
        return ResponseEntity.ok(Map.of(
                "success", true,
                "alertsSent", sentCount,
                "message", "Attendance shortage warning alerts sent successfully to " + sentCount + " students."
        ));
    }

    private List<AttendanceShortageDto> getAttendanceShortagesInternal() {
        try {
            String sqlShortage = "SELECT student_id, student_reg_no, student_name, student_email, student_phone, " +
                    "course_code, course_title, total_classes, attended_classes, attendance_percentage " +
                    "FROM v_attendance_shortage_list LIMIT 50";
            return jdbcTemplate.query(sqlShortage, (rs, i) -> {
                long total = rs.getLong("total_classes");
                long attended = rs.getLong("attended_classes");
                double pct = rs.getDouble("attendance_percentage");
                // Classes needed to reach 75%: (attended + x)/(total + x) >= 0.75  =>  x >= 3*total - 4*attended
                long needed = Math.max(0, (3 * total) - (4 * attended));
                return AttendanceShortageDto.builder()
                        .studentId(rs.getString("student_id"))
                        .studentRegNo(rs.getString("student_reg_no"))
                        .studentName(rs.getString("student_name"))
                        .studentEmail(rs.getString("student_email"))
                        .studentPhone(rs.getString("student_phone"))
                        .courseCode(rs.getString("course_code"))
                        .courseTitle(rs.getString("course_title"))
                        .totalClasses(total)
                        .attendedClasses(attended)
                        .attendancePercentage(pct)
                        .classesNeededFor75(needed)
                        .build();
            });
        } catch (Exception e) {
            log.warn("Could not query v_attendance_shortage_list: {}", e.getMessage());
            return new ArrayList<>();
        }
    }
}
