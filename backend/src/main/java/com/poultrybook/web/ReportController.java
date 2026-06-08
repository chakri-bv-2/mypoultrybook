package com.poultrybook.web;

import com.poultrybook.domain.DailyProduction;
import com.poultrybook.domain.User;
import com.poultrybook.repository.DailyProductionRepository;
import com.poultrybook.repository.EggSaleRepository;
import com.poultrybook.repository.ExpenseRepository;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final DailyProductionRepository productionRepo;
    private final ExpenseRepository expenseRepo;
    private final EggSaleRepository saleRepo;
    private final DashboardService dashboardService;
    private final CurrentUserService currentUser;

    public ReportController(DailyProductionRepository productionRepo, ExpenseRepository expenseRepo,
                            EggSaleRepository saleRepo, DashboardService dashboardService,
                            CurrentUserService currentUser) {
        this.productionRepo = productionRepo;
        this.expenseRepo = expenseRepo;
        this.saleRepo = saleRepo;
        this.dashboardService = dashboardService;
        this.currentUser = currentUser;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        User u = currentUser.require();
        BigDecimal revenue = nz(saleRepo.totalRevenueForUser(u.getId()));
        BigDecimal expenses = nz(expenseRepo.totalForUser(u.getId()));

        int gradeA = 0, cracked = 0, dirty = 0;
        for (DailyProduction p : productionRepo.findByUser(u.getId())) {
            gradeA += p.getGradeAEggs();
            cracked += p.getCrackedEggs();
            dirty += p.getDirtyEggs();
        }
        int total = gradeA + cracked + dirty;
        double breakage = total == 0 ? 0 : Math.round((cracked + dirty) * 10000.0 / total) / 100.0;

        Map<String, Object> profitLoss = new LinkedHashMap<>();
        profitLoss.put("revenue", revenue);
        profitLoss.put("expenses", expenses);
        profitLoss.put("netProfit", revenue.subtract(expenses));

        Map<String, Object> production = new LinkedHashMap<>();
        production.put("gradeA", gradeA);
        production.put("cracked", cracked);
        production.put("dirty", dirty);
        production.put("total", total);
        production.put("breakagePercent", breakage);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("profitLoss", profitLoss);
        out.put("production", production);
        out.put("expenseBreakdown", dashboardService.expenseBreakdown(u));
        out.put("productionTrend", dashboardService.productionTrend(u, 30));
        return out;
    }

    private BigDecimal nz(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }
}
