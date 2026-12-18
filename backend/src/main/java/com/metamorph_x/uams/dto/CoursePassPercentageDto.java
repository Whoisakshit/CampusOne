package com.metamorph_x.uams.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoursePassPercentageDto {
    private String courseCode;
    private String courseTitle;
    private String semesterName;
    private long totalStudents;
    private long passedStudents;
    private long failedStudents;
    private double passPercentage;
}
