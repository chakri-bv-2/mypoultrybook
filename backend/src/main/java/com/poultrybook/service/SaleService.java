package com.poultrybook.service;

import com.poultrybook.domain.EggSale;
import com.poultrybook.domain.User;
import com.poultrybook.repository.EggSaleRepository;
import com.poultrybook.web.ApiException;
import com.poultrybook.web.dto.SaleDtos.SaleRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SaleService {

    private final EggSaleRepository saleRepo;

    public SaleService(EggSaleRepository saleRepo) {
        this.saleRepo = saleRepo;
    }

    public List<EggSale> listForUser(User user) {
        return saleRepo.findByUserIdOrderByDateDesc(user.getId());
    }

    public EggSale create(User user, SaleRequest req) {
        BigDecimal revenue = req.pricePerEgg().multiply(BigDecimal.valueOf(req.quantity()));
        return saleRepo.save(EggSale.builder()
                .user(user).date(req.date()).customerName(req.customerName())
                .quantity(req.quantity()).pricePerEgg(req.pricePerEgg()).revenue(revenue)
                .build());
    }

    public void delete(User user, Long id) {
        EggSale s = saleRepo.findById(id).orElseThrow(() -> ApiException.notFound("Sale not found"));
        if (!s.getUser().getId().equals(user.getId())) throw ApiException.forbidden("Not your sale");
        saleRepo.delete(s);
    }
}
