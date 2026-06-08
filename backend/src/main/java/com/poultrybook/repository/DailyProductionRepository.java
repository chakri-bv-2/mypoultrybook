package com.poultrybook.repository;

import com.poultrybook.domain.DailyProduction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface DailyProductionRepository extends JpaRepository<DailyProduction, Long> {

    @Query("SELECT p FROM DailyProduction p JOIN FETCH p.flock WHERE p.flock.user.id = :userId ORDER BY p.date DESC, p.id DESC")
    List<DailyProduction> findByUser(@Param("userId") Long userId);

    @Query("SELECT p FROM DailyProduction p JOIN FETCH p.flock WHERE p.flock.user.id = :userId AND p.date >= :from ORDER BY p.date ASC")
    List<DailyProduction> findByUserSince(@Param("userId") Long userId, @Param("from") LocalDate from);

    @Query("SELECT COALESCE(SUM(p.gradeAEggs + p.crackedEggs + p.dirtyEggs), 0) FROM DailyProduction p WHERE p.flock.user.id = :userId")
    long totalEggsForUser(@Param("userId") Long userId);
}
