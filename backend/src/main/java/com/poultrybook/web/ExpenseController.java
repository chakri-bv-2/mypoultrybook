package com.poultrybook.web;

import com.poultrybook.domain.User;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.ExpenseService;
import com.poultrybook.web.dto.ExpenseDtos.ExpenseRequest;
import com.poultrybook.web.dto.ExpenseDtos.ExpenseResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;
    private final CurrentUserService currentUser;

    public ExpenseController(ExpenseService expenseService, CurrentUserService currentUser) {
        this.expenseService = expenseService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<ExpenseResponse> list() {
        User u = currentUser.require();
        return expenseService.listForUser(u).stream().map(ExpenseResponse::from).toList();
    }

    @PostMapping
    public ExpenseResponse create(@Valid @RequestBody ExpenseRequest req) {
        return ExpenseResponse.from(expenseService.create(currentUser.require(), req));
    }

    @PutMapping("/{id}")
    public ExpenseResponse update(@PathVariable Long id, @Valid @RequestBody ExpenseRequest req) {
        return ExpenseResponse.from(expenseService.update(currentUser.require(), id, req));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        expenseService.delete(currentUser.require(), id);
    }
}
