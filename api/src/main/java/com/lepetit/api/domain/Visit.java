package com.lepetit.api.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/**
 * Uma linha por (caminho, ipHash, data): visitas repetidas do mesmo IP
 * no mesmo dia na mesma página não geram nova linha.
 */
@Entity
@Table(name = "visits",
        uniqueConstraints = @UniqueConstraint(columnNames = {"path", "ipHash", "date"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@IdClass(Visit.VisitId.class)
public class Visit {

    @Id
    private String path;

    @Id
    private String ipHash;

    @Id
    private LocalDate date;

    @Data
    @NoArgsConstructor @AllArgsConstructor
    public static class VisitId implements java.io.Serializable {
        private String path;
        private String ipHash;
        private LocalDate date;
    }
}
