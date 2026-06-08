package com.poultrybook.web.dto;

import com.poultrybook.domain.FlockBatch;
import com.poultrybook.domain.MortalityLog;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class FlockDtos {

    public record FlockRequest(
            @NotBlank String name,
            String breed,
            @Min(1) int initialCount,
            @NotNull LocalDate startDate,
            String notes
    ) {}

    public record FlockResponse(
            Long id,
            String name,
            String breed,
            int initialCount,
            int totalMortality,
            int liveCount,
            LocalDate startDate,
            String status,
            String notes
    ) {
        public static FlockResponse from(FlockBatch f, int totalMortality) {
            return new FlockResponse(
                    f.getId(), f.getName(), f.getBreed(), f.getInitialCount(),
                    totalMortality, Math.max(0, f.getInitialCount() - totalMortality),
                    f.getStartDate(), f.getStatus().name(), f.getNotes());
        }
    }

    public record MortalityRequest(
            @NotNull LocalDate date,
            @Min(1) int count,
            String cause
    ) {}

    public record MortalityResponse(Long id, Long flockId, LocalDate date, int count, String cause) {
        public static MortalityResponse from(MortalityLog m) {
            return new MortalityResponse(m.getId(), m.getFlock().getId(), m.getDate(), m.getCount(), m.getCause());
        }
    }
}
