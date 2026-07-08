package com.careerforge.coding.repository;

import com.careerforge.coding.model.CodingLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface CodingLogRepository extends JpaRepository<CodingLog, Long> {
    List<CodingLog> findByUserIdOrderBySolvedAtDesc(Long userId);

    @Query("SELECT c FROM CodingLog c WHERE c.userId = :userId AND c.solvedAt >= :from ORDER BY c.solvedAt DESC")
    List<CodingLog> findByUserIdAndSolvedAtAfter(@Param("userId") Long userId, @Param("from") LocalDate from);

    long countByUserId(Long userId);

    @Query("SELECT COUNT(c) FROM CodingLog c WHERE c.userId = :userId AND c.solvedAt = :date")
    long countByUserIdAndSolvedAt(@Param("userId") Long userId, @Param("date") LocalDate date);
}
