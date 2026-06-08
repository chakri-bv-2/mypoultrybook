package com.poultrybook.service;

import com.poultrybook.domain.DailyProduction;
import com.poultrybook.domain.FlockBatch;
import com.poultrybook.domain.User;
import com.poultrybook.repository.DailyProductionRepository;
import com.poultrybook.web.dto.ProductionDtos.ProductionRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductionService {

    private final DailyProductionRepository productionRepo;
    private final FlockService flockService;

    public ProductionService(DailyProductionRepository productionRepo, FlockService flockService) {
        this.productionRepo = productionRepo;
        this.flockService = flockService;
    }

    public List<DailyProduction> listForUser(User user) {
        return productionRepo.findByUser(user.getId());
    }

    public DailyProduction create(User user, ProductionRequest req) {
        FlockBatch flock = flockService.get(user, req.flockId()); // ownership check
        return productionRepo.save(DailyProduction.builder()
                .flock(flock).date(req.date())
                .gradeAEggs(req.gradeAEggs()).crackedEggs(req.crackedEggs()).dirtyEggs(req.dirtyEggs())
                .build());
    }

    public void delete(User user, Long id) {
        DailyProduction p = productionRepo.findById(id)
                .orElseThrow(() -> com.poultrybook.web.ApiException.notFound("Entry not found"));
        if (!p.getFlock().getUser().getId().equals(user.getId())) {
            throw com.poultrybook.web.ApiException.forbidden("Not your entry");
        }
        productionRepo.delete(p);
    }
}
