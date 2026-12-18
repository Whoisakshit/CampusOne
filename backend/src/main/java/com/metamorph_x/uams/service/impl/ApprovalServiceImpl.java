package com.metamorph_x.uams.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.metamorph_x.uams.dto.ApprovalActionRequest;
import com.metamorph_x.uams.dto.ApprovalCreateRequest;
import com.metamorph_x.uams.dto.ApprovalResponse;
import com.metamorph_x.uams.exception.ResourceNotFoundException;
import com.metamorph_x.uams.model.ApprovalRequest;
import com.metamorph_x.uams.model.Faculty;
import com.metamorph_x.uams.model.Student;
import com.metamorph_x.uams.model.User;
import com.metamorph_x.uams.repository.ApprovalRequestRepository;
import com.metamorph_x.uams.repository.FacultyRepository;
import com.metamorph_x.uams.repository.StudentRepository;
import com.metamorph_x.uams.repository.UserRepository;
import com.metamorph_x.uams.service.ApprovalService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApprovalServiceImpl implements ApprovalService {

    private final ApprovalRequestRepository approvalRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final FacultyRepository facultyRepository;

    @Override
    @Transactional
    public ApprovalResponse createRequest(ApprovalCreateRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Student student = studentRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for: " + email));

        ApprovalRequest entity = ApprovalRequest.builder()
                .student(student)
                .requestType(request.getRequestType().toUpperCase())
                .status("PENDING_ADVISOR")
                .reason(request.getReason())
                .details(request.getDetails())
                .build();

        return mapToResponse(approvalRepository.save(entity));
    }

    @Override
    public List<ApprovalResponse> getMyRequests() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Student student = studentRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        return approvalRepository.findByStudent_IdOrderByCreatedAtDesc(student.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ApprovalResponse> getPendingForAdvisor() {
        return approvalRepository.findByStatusOrderByCreatedAtDesc("PENDING_ADVISOR").stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ApprovalResponse> getPendingForHod() {
        return approvalRepository.findByStatusOrderByCreatedAtDesc("PENDING_HOD").stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ApprovalResponse> getAllRequests() {
        return approvalRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ApprovalResponse advisorAction(UUID requestId, ApprovalActionRequest request) {
        ApprovalRequest entity = approvalRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Approval request not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Faculty faculty = facultyRepository.findByUserEmail(email).orElse(null);

        if ("APPROVE".equalsIgnoreCase(request.getAction())) {
            entity.setStatus("PENDING_HOD");
        } else {
            entity.setStatus("REJECTED");
        }

        entity.setAdvisorId(faculty != null ? faculty.getId() : null);
        entity.setAdvisorRemarks(request.getRemarks());
        entity.setAdvisorActionAt(LocalDateTime.now());

        return mapToResponse(approvalRepository.save(entity));
    }

    @Override
    @Transactional
    public ApprovalResponse hodAction(UUID requestId, ApprovalActionRequest request) {
        ApprovalRequest entity = approvalRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Approval request not found"));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Faculty faculty = facultyRepository.findByUserEmail(email).orElse(null);

        if ("APPROVE".equalsIgnoreCase(request.getAction())) {
            entity.setStatus("APPROVED");
        } else {
            entity.setStatus("REJECTED");
        }

        entity.setHodId(faculty != null ? faculty.getId() : null);
        entity.setHodRemarks(request.getRemarks());
        entity.setHodActionAt(LocalDateTime.now());

        return mapToResponse(approvalRepository.save(entity));
    }

    private ApprovalResponse mapToResponse(ApprovalRequest req) {
        return ApprovalResponse.builder()
                .id(req.getId())
                .studentId(req.getStudent().getId())
                .studentName(req.getStudent().getUser().getName())
                .studentRegNo(req.getStudent().getStudentId())
                .departmentName(req.getStudent().getProgram() != null && req.getStudent().getProgram().getDepartment() != null
                        ? req.getStudent().getProgram().getDepartment().getName() : "N/A")
                .requestType(req.getRequestType())
                .status(req.getStatus())
                .reason(req.getReason())
                .details(req.getDetails())
                .advisorRemarks(req.getAdvisorRemarks())
                .advisorActionAt(req.getAdvisorActionAt())
                .hodRemarks(req.getHodRemarks())
                .hodActionAt(req.getHodActionAt())
                .createdAt(req.getCreatedAt())
                .updatedAt(req.getUpdatedAt())
                .build();
    }
}
