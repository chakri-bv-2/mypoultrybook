package com.poultrybook.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "daily_production")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DailyProduction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flock_id")
    private FlockBatch flock;

    @Column(nullable = false)
    private LocalDate date;

    @Builder.Default
    private int gradeAEggs = 0;

    @Builder.Default
    private int crackedEggs = 0;

    @Builder.Default
    private int dirtyEggs = 0;

    /** Total = gradeA + cracked + dirty. Stored for easy querying. */
    public int total() {
        return gradeAEggs + crackedEggs + dirtyEggs;
    }

    /** Breakage % = (cracked + dirty) / total * 100. */
    public double breakagePercent() {
        int t = total();
        return t == 0 ? 0.0 : Math.round(((crackedEggs + dirtyEggs) * 10000.0 / t)) / 100.0;
    }
}
