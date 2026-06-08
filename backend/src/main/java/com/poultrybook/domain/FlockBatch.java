package com.poultrybook.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "flock_batches")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FlockBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String name;          // e.g. "Batch A - Layers"

    private String breed;         // e.g. "BV-300", "Lohmann Brown"

    @Column(nullable = false)
    private int initialCount;     // birds at start

    @Column(nullable = false)
    private LocalDate startDate;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private FlockStatus status = FlockStatus.ACTIVE;

    @Column(length = 500)
    private String notes;

    public enum FlockStatus { ACTIVE, CLOSED }
}
