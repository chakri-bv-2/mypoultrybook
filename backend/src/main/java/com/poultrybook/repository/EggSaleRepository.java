package com.poultrybook.repository;

import com.poultrybook.domain.EggSale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface EggSaleRepository extends JpaRepository<EggSale, Long> {

    List<EggSale> findByUserIdOrderByDateDesc(Long userId);

    @Query("SELECT COALESCE(SUM(s.revenue), 0) FROM EggSale s WHERE s.user.id = :userId")
    BigDecimal totalRevenueForUser(@Param("userId") Long userId);
}
