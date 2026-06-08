package com.poultrybook.service;

import com.poultrybook.domain.Expense;
import com.poultrybook.domain.User;
import com.poultrybook.repository.ExpenseRepository;
import com.poultrybook.web.ApiException;
import com.poultrybook.web.dto.ExpenseDtos.ExpenseRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepo;

    public ExpenseService(ExpenseRepository expenseRepo) {
        this.expenseRepo = expenseRepo;
    }

    public List<Expense> listForUser(User user) {
        return expenseRepo.findByUserIdOrderByDateDesc(user.getId());
    }

    public Expense create(User user, ExpenseRequest req) {
        return expenseRepo.save(Expense.builder()
                .user(user).date(req.date()).category(parseCategory(req.category()))
                .amount(req.amount()).note(req.note()).build());
    }

    public Expense update(User user, Long id, ExpenseRequest req) {
        Expense e = owned(user, id);
        e.setDate(req.date());
        e.setCategory(parseCategory(req.category()));
        e.setAmount(req.amount());
        e.setNote(req.note());
        return expenseRepo.save(e);
    }

    public void delete(User user, Long id) {
        expenseRepo.delete(owned(user, id));
    }

    private Expense owned(User user, Long id) {
        Expense e = expenseRepo.findById(id).orElseThrow(() -> ApiException.notFound("Expense not found"));
        if (!e.getUser().getId().equals(user.getId())) throw ApiException.forbidden("Not your expense");
        return e;
    }

    private Expense.Category parseCategory(String c) {
        try {
            return Expense.Category.valueOf(c.toUpperCase());
        } catch (Exception ex) {
            throw ApiException.badRequest("Invalid category: " + c);
        }
    }
}
