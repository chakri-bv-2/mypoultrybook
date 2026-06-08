package com.poultrybook.domain;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "egg_sales")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EggSale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerEgg;

    /** Revenue = quantity * pricePerEgg, computed at save time. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal revenue;
}
