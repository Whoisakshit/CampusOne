package com.metamorph_x.uams.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.metamorph_x.uams.dto.ApprovalActionRequest;
import com.metamorph_x.uams.dto.ApprovalCreateRequest;
import com.metamorph_x.uams.dto.ApprovalResponse;
import com.metamorph_x.uams.service.ApprovalService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApprovalResponse> createRequest(@Valid @RequestBody ApprovalCreateRequest request) {
        return ResponseEntity.ok(approvalService.createRequest(request));
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ApprovalResponse>> getMyRequests() {
        return ResponseEntity.ok(approvalService.getMyRequests());
    }

    @GetMapping("/pending-advisor")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<List<ApprovalResponse>> getPendingForAdvisor() {
        return ResponseEntity.ok(approvalService.getPendingForAdvisor());
    }

    @GetMapping("/pending-hod")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN', 'REGISTRAR')")
    public ResponseEntity<List<ApprovalResponse>> getPendingForHod() {
        return ResponseEntity.ok(approvalService.getPendingForHod());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'REGISTRAR')")
    public ResponseEntity<List<ApprovalResponse>> getAllRequests() {
        return ResponseEntity.ok(approvalService.getAllRequests());
    }

    @PutMapping("/{id}/advisor-action")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<ApprovalResponse> advisorAction(
            @PathVariable UUID id,
            @Valid @RequestBody ApprovalActionRequest request) {
        return ResponseEntity.ok(approvalService.advisorAction(id, request));
    }

    @PutMapping("/{id}/hod-action")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN', 'REGISTRAR')")
    public ResponseEntity<ApprovalResponse> hodAction(
            @PathVariable UUID id,
            @Valid @RequestBody ApprovalActionRequest request) {
        return ResponseEntity.ok(approvalService.hodAction(id, request));
    }
}
