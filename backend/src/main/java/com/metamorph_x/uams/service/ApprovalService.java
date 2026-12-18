package com.metamorph_x.uams.service;

import java.util.List;
import java.util.UUID;

import com.metamorph_x.uams.dto.ApprovalActionRequest;
import com.metamorph_x.uams.dto.ApprovalCreateRequest;
import com.metamorph_x.uams.dto.ApprovalResponse;

public interface ApprovalService {
    ApprovalResponse createRequest(ApprovalCreateRequest request);
    List<ApprovalResponse> getMyRequests();
    List<ApprovalResponse> getPendingForAdvisor();
    List<ApprovalResponse> getPendingForHod();
    List<ApprovalResponse> getAllRequests();
    ApprovalResponse advisorAction(UUID requestId, ApprovalActionRequest request);
    ApprovalResponse hodAction(UUID requestId, ApprovalActionRequest request);
}
