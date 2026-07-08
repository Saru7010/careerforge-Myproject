package com.careerforge.resume.repository;

import com.careerforge.resume.model.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    List<ResumeAnalysis> findByUserIdOrderByUploadedAtDesc(Long userId);
    Optional<ResumeAnalysis> findTopByUserIdOrderByUploadedAtDesc(Long userId);
}
