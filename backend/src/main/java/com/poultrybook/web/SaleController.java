package com.poultrybook.web;

import com.poultrybook.domain.User;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.SaleService;
import com.poultrybook.web.dto.SaleDtos.SaleRequest;
import com.poultrybook.web.dto.SaleDtos.SaleResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    private final SaleService saleService;
    private final CurrentUserService currentUser;

    public SaleController(SaleService saleService, CurrentUserService currentUser) {
        this.saleService = saleService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<SaleResponse> list() {
        User u = currentUser.require();
        return saleService.listForUser(u).stream().map(SaleResponse::from).toList();
    }

    @PostMapping
    public SaleResponse create(@Valid @RequestBody SaleRequest req) {
        return SaleResponse.from(saleService.create(currentUser.require(), req));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        saleService.delete(currentUser.require(), id);
    }
}
