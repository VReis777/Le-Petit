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
    private Boolean quoteOnly;

    private String subcategory;

    private String image;

    /** Fotos extras do produto, separadas por vírgula (ex: /img/a.jpg,/img/b.jpg). */
    @Column(name = "images", length = 2000)
    private String images;

    /** Visível no site quando true. Null no banco = visível. */
    @Builder.Default
    private Boolean active = true;

    /** null = sem limite de estoque. */
    private Integer stock;

    /** Último dia para encomendar (yyyy-MM-dd); null = sem prazo. */
    @Column(name = "order_deadline")
    private String orderDeadline;
}
