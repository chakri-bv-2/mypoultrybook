package com.poultrybook.web.dto;

import com.poultrybook.domain.DailyProduction;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class ProductionDtos {

    public record ProductionRequest(
            @NotNull Long flockId,
            @NotNull LocalDate date,
            @Min(0) int gradeAEggs,
            @Min(0) int crackedEggs,
            @Min(0) int dirtyEggs
    ) {}

    public record ProductionResponse(
            Long id,
            Long flockId,
            String flockName,
            LocalDate date,
            int gradeAEggs,
            int crackedEggs,
            int dirtyEggs,
            int total,
            double breakagePercent
    ) {
        public static ProductionResponse from(DailyProduction p) {
            return new ProductionResponse(
                    p.getId(), p.getFlock().getId(), p.getFlock().getName(), p.getDate(),
                    p.getGradeAEggs(), p.getCrackedEggs(), p.getDirtyEggs(),
                    p.total(), p.breakagePercent());
        }
    }
}
