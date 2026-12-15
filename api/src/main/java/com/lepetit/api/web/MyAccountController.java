package com.lepetit.api.web;

import com.lepetit.api.domain.Order;
import com.lepetit.api.domain.User;
import com.lepetit.api.repository.UserRepository;
import com.lepetit.api.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/** Área do cliente logado: pedidos vinculados ao e-mail da conta. */
@RestController
@RequestMapping("/api/my")
@RequiredArgsConstructor
public class MyAccountController {

    private final OrderService orderService;
    private final UserRepository users;

    @GetMapping("/orders")
    public List<Map<String, Object>> myOrders() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        User user = users.findById(Long.valueOf(String.valueOf(auth.getPrincipal())))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        return orderService.findByCustomerEmail(user.getEmail()).stream().map(o -> {
            Map<String, Object> m = new java.util.LinkedHashMap<String, Object>();
            m.put("code", o.getCode());
            m.put("status", o.getStatus().name());
            m.put("trackingCode", o.getTrackingCode());
            m.put("total", o.getTotal());
            m.put("paymentMethod", o.getPaymentMethod().name());
            m.put("items", o.getItems().stream().map(i -> Map.of(
                    "productName", i.getProductName(), "qty", i.getQty())).toList());
            m.put("createdAt", o.getCreatedAt().toString());
            return m;
        }).toList();
    }
}
