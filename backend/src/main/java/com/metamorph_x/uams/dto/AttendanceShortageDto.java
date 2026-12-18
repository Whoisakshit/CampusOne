package com.metamorph_x.uams.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceShortageDto {
    private String studentId;
    private String studentRegNo;
    private String studentName;
    private String studentEmail;
    private String studentPhone;
    private String courseCode;
    private String courseTitle;
    private long totalClasses;
    private long attendedClasses;
    private double attendancePercentage;
    private long classesNeededFor75;
}
