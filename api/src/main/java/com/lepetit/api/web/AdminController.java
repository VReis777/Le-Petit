package com.lepetit.api.web;

import com.lepetit.api.domain.Order;
import com.lepetit.api.domain.Product;
import com.lepetit.api.domain.User;
import com.lepetit.api.repository.OrderRepository;
import com.lepetit.api.repository.UserRepository;
import com.lepetit.api.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/** Painel administrativo: métricas, pedidos e fluxo de caixa. Apenas ROLE_ADMIN. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderRepository orders;
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final ProductService productService;

    public record OrderPatch(String status, String trackingCode, Boolean sinalPaid, Boolean paidInFull) {}

    // ---------- Usuários (admin cadastra e-mail da Flávia etc.) ----------

    public record UserRequest(String email, String password, String role) {}

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return users.findAll().stream().map(u -> Map.<String, Object>of(
                "id", u.getId(),
                "email", u.getEmail(),
                "role", u.getRole().name(),
                "createdAt", u.getCreatedAt().toString()
        )).toList();
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createUser(@RequestBody UserRequest req) {
        if (req.email() == null || !req.email().contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "E-mail inválido");
        }
        if (users.findByEmailIgnoreCase(req.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        String password = (req.password() == null || req.password().isBlank())
                ? "senh@123" : req.password();
        if (password.length() < 6 || password.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha deve ter entre 6 e 12 caracteres");
        }
        User.Role role;
        try {
            role = User.Role.valueOf((req.role() == null ? "CUSTOMER" : req.role()).toUpperCase());
        } catch (IllegalArgumentException e) {
            role = User.Role.CUSTOMER;
        }
        // TODO(pós-presente): enviar e-mail com senha inicial / link de troca
        // quando o e-mail oficial da Le Petit existir.
        User u = User.builder()
                .email(req.email().toLowerCase().trim())
                .passwordHash(encoder.encode(password))
                .role(role)
                .mustChangePassword(false)
                .build();
        users.save(u);
        return Map.of("id", u.getId(), "email", u.getEmail(), "role", u.getRole().name());
    }

    @DeleteMapping("/users/{id}")
    public Map<String, String> deleteUser(@PathVariable Long id) {
        users.deleteById(id);
        return Map.of("status", "ok");
    }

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

    /** Todos os pedidos para o painel: prioridade primeiro, depois quem pediu antes. */
    @GetMapping("/orders")
    public List<Order> listOrders() {
        return orders.findAll().stream()
                .sorted(Comparator
                        .comparing((Order o) -> o.getPriority() != null ? o.getPriority() : 0).reversed()
                        .thenComparing(Order::getCreatedAt))
                .toList();
    }

    /** Sobe/desce a prioridade manual de um pedido (0 = volta à ordem normal). */
    @PatchMapping("/orders/{code}/priority")
    public Order updatePriority(@PathVariable String code, @RequestBody Map<String, Integer> body) {
        Order o = orders.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado: " + code));
        o.setPriority(body.getOrDefault("priority", 0));
        return orders.save(o);
    }

    @PatchMapping("/orders/{code}/status")
    public Order updateStatus(@PathVariable String code, @RequestBody OrderPatch patch) {
        Order o = orders.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado: " + code));
        if (patch.status() != null) o.setStatus(Order.Status.valueOf(patch.status().toUpperCase()));
        if (patch.trackingCode() != null) o.setTrackingCode(patch.trackingCode());
        if (patch.sinalPaid() != null) o.setSinalPaid(patch.sinalPaid());
        if (patch.paidInFull() != null) o.setPaidInFull(patch.paidInFull());
        return orders.save(o);
    }

    @DeleteMapping("/orders/{code}")
    public Map<String, String> deleteOrder(@PathVariable String code) {
        Order o = orders.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Pedido não encontrado: " + code));
        orders.delete(o);
        return Map.of("status", "ok");
    }

    // ---------- Catálogo (produtos/abas) ----------

    @GetMapping("/products")
    public List<Product> listProducts() {
        return productService.findAll();
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(@RequestBody Product p) {
        return productService.save(p);
    }

    @PutMapping("/products/{id}")
    public Product updateProduct(@PathVariable String id, @RequestBody Product p) {
        p.setId(id);
        return productService.save(p);
    }

    @DeleteMapping("/products/{id}")
    public Map<String, String> deleteProduct(@PathVariable String id) {
        productService.delete(id);
        return Map.of("status", "ok");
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
        m.put("priority", o.getPriority());
        m.put("itemsCount", o.getItems().stream().mapToInt(Order.OrderItem::getQty).sum());
        m.put("createdAt", o.getCreatedAt().toString());
        return m;
    }
}
