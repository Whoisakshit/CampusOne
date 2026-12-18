package com.metamorph_x.uams.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalCreateRequest {
    @NotBlank(message = "Request type is required (LEAVE, BONAFIDE, NO_DUES)")
    private String requestType;

    @NotBlank(message = "Reason is required")
    private String reason;

    private String details;
}
