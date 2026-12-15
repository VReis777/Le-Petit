package com.lepetit.api.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private String category;

    @Column(name = "price_from", nullable = false)
    private Double priceFrom;

    @Column(nullable = false)
    private String unit;

    private String badge;

    @Column(name = "is_quote_only")
    private boolean quoteOnly;
}
