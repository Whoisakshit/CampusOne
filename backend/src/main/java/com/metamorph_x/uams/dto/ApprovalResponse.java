package com.metamorph_x.uams.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalResponse {
    private UUID id;
    private UUID studentId;
    private String studentName;
    private String studentRegNo;
    private String departmentName;
    private String requestType;
    private String status;
    private String reason;
    private String details;
    private String advisorRemarks;
    private LocalDateTime advisorActionAt;
    private String hodRemarks;
    private LocalDateTime hodActionAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
