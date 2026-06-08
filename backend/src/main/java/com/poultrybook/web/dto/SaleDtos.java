package com.poultrybook.web.dto;

import com.poultrybook.domain.EggSale;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class SaleDtos {

    public record SaleRequest(
            @NotNull LocalDate date,
            @NotBlank String customerName,
            @Min(1) int quantity,
            @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal pricePerEgg
    ) {}

    public record SaleResponse(
            Long id,
            LocalDate date,
            String customerName,
            int quantity,
            BigDecimal pricePerEgg,
            BigDecimal revenue
    ) {
        public static SaleResponse from(EggSale s) {
            return new SaleResponse(s.getId(), s.getDate(), s.getCustomerName(),
                    s.getQuantity(), s.getPricePerEgg(), s.getRevenue());
        }
    }
}
