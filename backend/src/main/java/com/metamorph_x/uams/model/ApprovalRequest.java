package com.metamorph_x.uams.model;

import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "approval_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class ApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "id", length = 36)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "request_type", nullable = false, length = 50)
    private String requestType; // 'LEAVE', 'BONAFIDE', 'NO_DUES'

    @Column(nullable = false, length = 50)
    @Builder.Default
    private String status = "PENDING_ADVISOR"; // 'PENDING_ADVISOR', 'PENDING_HOD', 'APPROVED', 'REJECTED'

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(columnDefinition = "TEXT")
    private String details;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "advisor_id", length = 36)
    private UUID advisorId;

    @Column(name = "advisor_remarks", columnDefinition = "TEXT")
    private String advisorRemarks;

    @Column(name = "advisor_action_at")
    private LocalDateTime advisorActionAt;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "hod_id", length = 36)
    private UUID hodId;

    @Column(name = "hod_remarks", columnDefinition = "TEXT")
    private String hodRemarks;

    @Column(name = "hod_action_at")
    private LocalDateTime hodActionAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
