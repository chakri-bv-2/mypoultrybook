package com.poultrybook.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "mortality_log")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MortalityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flock_id")
    private FlockBatch flock;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private int count;

    private String cause;
}
