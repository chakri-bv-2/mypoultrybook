package com.poultrybook.repository;

import com.poultrybook.domain.MortalityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MortalityLogRepository extends JpaRepository<MortalityLog, Long> {

    List<MortalityLog> findByFlockIdOrderByDateDesc(Long flockId);

    @Query("SELECT COALESCE(SUM(m.count), 0) FROM MortalityLog m WHERE m.flock.id = :flockId")
    int totalMortalityForFlock(@Param("flockId") Long flockId);
}
