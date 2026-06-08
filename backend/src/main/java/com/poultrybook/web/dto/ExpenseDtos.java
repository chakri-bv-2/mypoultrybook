package com.poultrybook.web.dto;

import com.poultrybook.domain.Expense;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseDtos {

    public record ExpenseRequest(
            @NotNull LocalDate date,
            @NotNull String category,
            @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal amount,
            String note
    ) {}

    public record ExpenseResponse(
            Long id,
            LocalDate date,
            String category,
            BigDecimal amount,
            String note
    ) {
        public static ExpenseResponse from(Expense e) {
            return new ExpenseResponse(e.getId(), e.getDate(), e.getCategory().name(), e.getAmount(), e.getNote());
        }
    }
}
