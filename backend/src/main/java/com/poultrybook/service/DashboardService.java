package com.poultrybook.service;

import com.poultrybook.domain.DailyProduction;
import com.poultrybook.domain.Expense;
import com.poultrybook.domain.FlockBatch;
import com.poultrybook.domain.User;
import com.poultrybook.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class DashboardService {

    private final DailyProductionRepository productionRepo;
    private final ExpenseRepository expenseRepo;
    private final EggSaleRepository saleRepo;
    private final FlockBatchRepository flockRepo;
    private final MortalityLogRepository mortalityRepo;

    public DashboardService(DailyProductionRepository productionRepo, ExpenseRepository expenseRepo,
                            EggSaleRepository saleRepo, FlockBatchRepository flockRepo,
                            MortalityLogRepository mortalityRepo) {
        this.productionRepo = productionRepo;
        this.expenseRepo = expenseRepo;
        this.saleRepo = saleRepo;
        this.flockRepo = flockRepo;
        this.mortalityRepo = mortalityRepo;
    }

    public Map<String, Object> summary(User user) {
        Long uid = user.getId();
        long totalEggs = productionRepo.totalEggsForUser(uid);
        BigDecimal revenue = nz(saleRepo.totalRevenueForUser(uid));
        BigDecimal expenses = nz(expenseRepo.totalForUser(uid));
        BigDecimal netProfit = revenue.subtract(expenses);

        int liveBirds = 0;
        for (FlockBatch f : flockRepo.findByUserIdOrderByStartDateDesc(uid)) {
            if (f.getStatus() == FlockBatch.FlockStatus.ACTIVE) {
                liveBirds += Math.max(0, f.getInitialCount() - mortalityRepo.totalMortalityForFlock(f.getId()));
            }
        }

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalEggs", totalEggs);
        kpis.put("revenue", revenue);
        kpis.put("expenses", expenses);
        kpis.put("netProfit", netProfit);
        kpis.put("liveBirds", liveBirds);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("kpis", kpis);
        out.put("productionTrend", productionTrend(user, 7));
        out.put("expenseBreakdown", expenseBreakdown(user));
        return out;
    }

    /** Eggs collected per day for the last N days (zero-filled). */
    public List<Map<String, Object>> productionTrend(User user, int days) {
        LocalDate from = LocalDate.now().minusDays(days - 1L);
        Map<LocalDate, Long> byDate = new HashMap<>();
        for (DailyProduction p : productionRepo.findByUserSince(user.getId(), from)) {
            byDate.merge(p.getDate(), (long) p.total(), Long::sum);
        }
        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate d = from.plusDays(i);
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", d.toString());
            point.put("eggs", byDate.getOrDefault(d, 0L));
            trend.add(point);
        }
        return trend;
    }

    /** Total expense amount per category (only non-zero categories). */
    public List<Map<String, Object>> expenseBreakdown(User user) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Object[] row : expenseRepo.sumByCategory(user.getId())) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("category", ((Expense.Category) row[0]).name());
            m.put("amount", row[1]);
            out.add(m);
        }
        return out;
    }

    private BigDecimal nz(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }
}
