package com.metamorph_x.uams.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDashboardResponse {
    private List<CoursePassPercentageDto> coursePassRates;
    private List<AttendanceShortageDto> attendanceShortages;
    private List<FeeCollectionSummaryDto> feeSummaries;
    private long totalShortageStudents;
    private double overallPassRate;
}
