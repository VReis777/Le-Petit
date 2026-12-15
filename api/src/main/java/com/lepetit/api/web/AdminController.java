package com.lepetit.api.web;

import com.lepetit.api.domain.Order;
import com.lepetit.api.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/** Painel administrativo: métricas, pedidos e fluxo de caixa. Apenas ROLE_ADMIN. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderRepository orders;

    public record OrderPatch(String status, String trackingCode) {}

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {

        LocalDate f = from != null ? from : LocalDate.now().minusDays(30);
        LocalDate t = to != null ? to : LocalDate.now();

        List<Order> all = orders.findAll();
        List<Order> inRange = all.stream()
                .filter(o -> {
                    LocalDate d = o.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
                    return !d.isBefore(f) && !d.isAfter(t);
                }).toList();

        double revenue = inRange.stream().mapToDouble(Order::getTotal).sum();
        double avgTicket = inRange.isEmpty() ? 0 : revenue / inRange.size();
        Map<String, Long> byStatus = inRange.stream()
                .collect(Collectors.groupingBy(o -> o.getStatus().name(), Collectors.counting()));
        Map<String, Double> revenueByDay = inRange.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate().toString(),
                        Collectors.summingDouble(Order::getTotal)));
        Map<String, Long> byPayment = inRange.stream()
                .collect(Collectors.groupingBy(o -> o.getPaymentMethod().name(), Collectors.counting()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("period", Map.of("from", f.toString(), "to", t.toString()));
        result.put("ordersCount", inRange.size());
        result.put("revenue", Math.round(revenue * 100) / 100.0);
        result.put("avgTicket", Math.round(avgTicket * 100) / 100.0);
        result.put("byStatus", byStatus);
        result.put("byPaymentMethod", byPayment);
        result.put("revenueByDay", new TreeMap<>(revenueByDay));
        result.put("recentOrders", inRange.stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .limit(20)
                .map(this::orderSummary)
                .toList());
        return result;
    }

    @PatchMapping("/orders/{code}/status")
    public Order updateStatus(@PathVariable String code, @RequestBody OrderPatch patch) {
        Order o = orders.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado: " + code));
        if (patch.status() != null) o.setStatus(Order.Status.valueOf(patch.status().toUpperCase()));
        if (patch.trackingCode() != null) o.setTrackingCode(patch.trackingCode());
        return orders.save(o);
    }

    private Map<String, Object> orderSummary(Order o) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("code", o.getCode());
        m.put("customerName", o.getCustomerName());
        m.put("customerEmail", o.getCustomerEmail());
        m.put("customerPhone", o.getCustomerPhone());
        m.put("status", o.getStatus().name());
        m.put("paymentMethod", o.getPaymentMethod().name());
        m.put("total", o.getTotal());
        m.put("shipping", o.getShipping());
        m.put("trackingCode", o.getTrackingCode());
        m.put("itemsCount", o.getItems().stream().mapToInt(Order.OrderItem::getQty).sum());
        m.put("createdAt", o.getCreatedAt().toString());
        return m;
    }
}
