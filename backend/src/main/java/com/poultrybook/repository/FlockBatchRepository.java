package com.poultrybook.repository;

import com.poultrybook.domain.FlockBatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FlockBatchRepository extends JpaRepository<FlockBatch, Long> {
    List<FlockBatch> findByUserIdOrderByStartDateDesc(Long userId);
}
