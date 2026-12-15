package com.lepetit.api.web;

import com.lepetit.api.domain.Order;
import com.lepetit.api.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Order create(@RequestBody OrderService.CreateOrderRequest req) {
        return service.create(req);
    }

    /**
     * Consulta pública por código: retorna APENAS dados de acompanhamento.
     * Dados pessoais do cliente nunca saem por esta rota.
     */
    @GetMapping("/{code}")
    public Map<String, Object> get(@PathVariable String code) {
        Order o = service.findByCode(code);
        return Map.of(
                "code", o.getCode(),
                "status", o.getStatus().name(),
                "trackingCode", o.getTrackingCode() != null ? o.getTrackingCode() : "",
                "total", o.getTotal(),
                "createdAt", o.getCreatedAt().toString());
    }

    @GetMapping
    public List<Order> all() {
        return service.findAll();
    }

    @PatchMapping("/{code}/status")
    public Order updateStatus(@PathVariable String code,
                              @RequestBody Map<String, String> body) {
        Order.Status status = Order.Status.valueOf(body.get("status").toUpperCase());
        return service.updateStatus(code, status, body.get("trackingCode"));
    }
}
