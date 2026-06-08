package com.poultrybook.web;

import com.poultrybook.domain.User;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final CurrentUserService currentUser;

    public DashboardController(DashboardService dashboardService, CurrentUserService currentUser) {
        this.dashboardService = dashboardService;
        this.currentUser = currentUser;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return dashboardService.summary(currentUser.require());
    }

    @GetMapping("/production-trend")
    public List<Map<String, Object>> productionTrend(@RequestParam(defaultValue = "7") int days) {
        User u = currentUser.require();
        return dashboardService.productionTrend(u, Math.max(1, Math.min(days, 90)));
    }

    @GetMapping("/expense-breakdown")
    public List<Map<String, Object>> expenseBreakdown() {
        return dashboardService.expenseBreakdown(currentUser.require());
    }
}
