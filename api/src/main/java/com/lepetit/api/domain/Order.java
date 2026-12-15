package com.lepetit.api.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {

    public enum Status { RECEBIDO, SINAL_CONFIRMADO, EM_PRODUCAO, PRONTO_RETIRADA, ENTREGUE, CANCELADO }
    public enum PaymentMethod { PIX, CARTAO, DINHEIRO, COMBINADO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    // dados do cliente
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String cep;
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(nullable = false)
    private Double total;

    @Column(nullable = false)
    private Double shipping;

    private String trackingCode;

    /** Sinal de 50% confirmado pela Flávia. Null no banco = não pago. */
    @Builder.Default
    private Boolean sinalPaid = false;

    /** Pedido pago integralmente. Null no banco = não pago. */
    @Builder.Default
    private Boolean paidInFull = false;

    /** Prioridade manual definida pelo admin (0 = normal). */
    @Builder.Default
    private Integer priority = 0;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "order_items", joinColumns = @JoinColumn(name = "order_id"))
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = Instant.now();
        if (status == null) status = Status.RECEBIDO;
        if (priority == null) priority = 0;
        if (sinalPaid == null) sinalPaid = false;
        if (paidInFull == null) paidInFull = false;
    }

    @Embeddable
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class OrderItem {
        private String productId;
        private String productName;
        private Integer qty;
        private Double unitPrice;
        private String note;
    }
}
