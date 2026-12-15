package com.lepetit.api.service;

import com.lepetit.api.domain.Order;
import com.lepetit.api.domain.Product;
import com.lepetit.api.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductService productService;
    private final NotificationService notificationService;
    private final SecureRandom random = new SecureRandom();

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public record ItemRequest(String productId, Integer qty, String note) {}

    public record CustomerRequest(String name, String email, String phone,
                                  String cep, String address, String paymentMethod) {}

    public record CreateOrderRequest(CustomerRequest customer, List<ItemRequest> items) {}

    @Transactional
    public Order create(CreateOrderRequest req) {
        if (req.items() == null || req.items().isEmpty()) {
            throw new IllegalArgumentException("Pedido sem itens");
        }

        List<Order.OrderItem> items = req.items().stream().map(ir -> {
            Product p = productService.findById(ir.productId());
            int qty = ir.qty() == null ? 1 : ir.qty();
            if (p.getStock() != null) {
                if (p.getStock() < qty) {
                    throw new IllegalArgumentException(
                            "Estoque insuficiente para " + p.getName() + " (restam " + p.getStock() + ")");
                }
                p.setStock(p.getStock() - qty);
            }
            return Order.OrderItem.builder()
                    .productId(p.getId())
                    .productName(p.getName())
                    .qty(qty)
                    .unitPrice(p.getPriceFrom())
                    .note(ir.note())
                    .build();
        }).toList();

        double total = items.stream()
                .mapToDouble(i -> i.getUnitPrice() * i.getQty()).sum();

        Order.PaymentMethod pm;
        try {
            pm = Order.PaymentMethod.valueOf(req.customer().paymentMethod().toUpperCase());
        } catch (Exception e) {
            pm = Order.PaymentMethod.PIX;
        }

        Order order = Order.builder()
                .code("LP-" + randomCode())
                .customerName(req.customer().name())
                .customerEmail(req.customer().email())
                .customerPhone(req.customer().phone())
                .cep(req.customer().cep())
                .address(req.customer().address())
                .paymentMethod(pm)
                .status(Order.Status.RECEBIDO)
                .total(Math.round(total * 100.0) / 100.0)
                .shipping(0.0)
                .items(items)
                .build();

        Order saved = orderRepository.save(order);
        notificationService.notifyNewOrder(saved);
        return saved;
    }

    private String randomCode() {
        StringBuilder sb = new StringBuilder(6);
        for (int i = 0; i < 6; i++) sb.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
        return sb.toString();
    }

    public Order findByCode(String code) {
        return orderRepository.findByCode(code)
                .orElseThrow(() -> new OrderNotFoundException(code));
    }

    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    public List<Order> findByCustomerEmail(String email) {
        return orderRepository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    @Transactional
    public Order updateStatus(String code, Order.Status status, String trackingCode) {
        Order o = findByCode(code);
        o.setStatus(status);
        if (trackingCode != null) o.setTrackingCode(trackingCode);
        return orderRepository.save(o);
    }

    public static class OrderNotFoundException extends RuntimeException {
        public OrderNotFoundException(String code) {
            super("Pedido não encontrado: " + code);
        }
    }
}
