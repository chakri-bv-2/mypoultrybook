package com.poultrybook.web;

import com.poultrybook.domain.User;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.ProductionService;
import com.poultrybook.web.dto.ProductionDtos.ProductionRequest;
import com.poultrybook.web.dto.ProductionDtos.ProductionResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/production")
public class ProductionController {

    private final ProductionService productionService;
    private final CurrentUserService currentUser;

    public ProductionController(ProductionService productionService, CurrentUserService currentUser) {
        this.productionService = productionService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<ProductionResponse> list() {
        User u = currentUser.require();
        return productionService.listForUser(u).stream().map(ProductionResponse::from).toList();
    }

    @PostMapping
    public ProductionResponse create(@Valid @RequestBody ProductionRequest req) {
        User u = currentUser.require();
        return ProductionResponse.from(productionService.create(u, req));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        productionService.delete(currentUser.require(), id);
    }
}
