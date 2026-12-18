package com.metamorph_x.uams.dto;

import java.time.LocalDate;
import java.util.UUID;
import com.metamorph_x.uams.model.enums.AttendanceStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceResponse {
    private UUID id;
    private UUID enrollmentId;
    private String studentName;
    private String courseCode;
    private String courseTitle;
    private String sectionName;
    private LocalDate classDate;
    private AttendanceStatus status;
}
