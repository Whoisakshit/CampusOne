package com.metamorph_x.uams.repository;

import com.metamorph_x.uams.model.GradingPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.Optional;

@Repository
public interface GradingPolicyRepository extends JpaRepository<GradingPolicy, Long> {
    @Query(value = "SELECT * FROM grading_policies WHERE :marks >= min_marks ORDER BY min_marks DESC LIMIT 1", nativeQuery = true)
    Optional<GradingPolicy> findByMarks(@Param("marks") BigDecimal marks);
}
