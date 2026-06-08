package com.poultrybook.config;

import com.poultrybook.domain.*;
import com.poultrybook.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Random;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(UserRepository users, FlockBatchRepository flocks,
                           MortalityLogRepository mortality, DailyProductionRepository production,
                           ExpenseRepository expenses, EggSaleRepository sales, PasswordEncoder encoder) {
        return args -> {
            if (users.count() > 0) return;
            Random rnd = new Random(7);

            User demo = users.save(User.builder()
                    .name("Demo Farmer").email("demo@poultrybook.in").phone("9000000001")
                    .password(encoder.encode("demo123")).farmName("Green Valley Poultry").build());

            FlockBatch layers = flocks.save(FlockBatch.builder()
                    .user(demo).name("Batch A - Layers").breed("BV-300")
                    .initialCount(500).startDate(LocalDate.now().minusMonths(4))
                    .status(FlockBatch.FlockStatus.ACTIVE).notes("Main laying flock").build());

            FlockBatch pullets = flocks.save(FlockBatch.builder()
                    .user(demo).name("Batch B - Pullets").breed("Lohmann Brown")
                    .initialCount(300).startDate(LocalDate.now().minusMonths(2))
                    .status(FlockBatch.FlockStatus.ACTIVE).notes("Young layers coming into production").build());

            mortality.save(MortalityLog.builder().flock(layers).date(LocalDate.now().minusDays(20)).count(6).cause("Heat stress").build());
            mortality.save(MortalityLog.builder().flock(layers).date(LocalDate.now().minusDays(8)).count(3).cause("Disease").build());
            mortality.save(MortalityLog.builder().flock(pullets).date(LocalDate.now().minusDays(5)).count(2).cause("Injury").build());

            // 14 days of production for both flocks
            for (int i = 13; i >= 0; i--) {
                LocalDate d = LocalDate.now().minusDays(i);
                int aLay = 380 + rnd.nextInt(60);
                production.save(DailyProduction.builder().flock(layers).date(d)
                        .gradeAEggs(aLay).crackedEggs(rnd.nextInt(12)).dirtyEggs(rnd.nextInt(8)).build());
                int aPul = 120 + rnd.nextInt(50);
                production.save(DailyProduction.builder().flock(pullets).date(d)
                        .gradeAEggs(aPul).crackedEggs(rnd.nextInt(8)).dirtyEggs(rnd.nextInt(6)).build());
            }

            // Expenses across categories
            seedExpense(expenses, demo, 12, Expense.Category.FEED, "18500", "Layer feed - 20 bags");
            seedExpense(expenses, demo, 10, Expense.Category.MEDICINE, "3200", "Vaccination");
            seedExpense(expenses, demo, 7, Expense.Category.LABOR, "9000", "Monthly wages");
            seedExpense(expenses, demo, 5, Expense.Category.ELECTRICITY, "2400", "Power bill");
            seedExpense(expenses, demo, 3, Expense.Category.TRANSPORT, "1500", "Delivery fuel");
            seedExpense(expenses, demo, 2, Expense.Category.FEED, "17800", "Layer feed restock");
            seedExpense(expenses, demo, 1, Expense.Category.OTHER, "800", "Equipment repair");

            // Sales
            seedSale(sales, demo, 11, "Sri Lakshmi Stores", 2400, "6.50");
            seedSale(sales, demo, 8, "Anand Bakery", 1500, "6.80");
            seedSale(sales, demo, 5, "Local Market", 3000, "6.20");
            seedSale(sales, demo, 3, "Hotel Sunrise", 1800, "7.00");
            seedSale(sales, demo, 1, "Sri Lakshmi Stores", 2600, "6.60");
        };
    }

    private void seedExpense(ExpenseRepository repo, User u, int daysAgo, Expense.Category cat, String amt, String note) {
        repo.save(Expense.builder().user(u).date(LocalDate.now().minusDays(daysAgo))
                .category(cat).amount(new BigDecimal(amt)).note(note).build());
    }

    private void seedSale(EggSaleRepository repo, User u, int daysAgo, String customer, int qty, String price) {
        BigDecimal p = new BigDecimal(price);
        repo.save(EggSale.builder().user(u).date(LocalDate.now().minusDays(daysAgo))
                .customerName(customer).quantity(qty).pricePerEgg(p)
                .revenue(p.multiply(BigDecimal.valueOf(qty))).build());
    }
}
