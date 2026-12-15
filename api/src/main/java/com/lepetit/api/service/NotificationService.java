package com.lepetit.api.service;

import com.lepetit.api.domain.Order;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Notifica a Flávia no WhatsApp quando entra um pedido novo, via Z-API.
 * Se as credenciais não estiverem configuradas, apenas loga e segue.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    @Value("${lepetit.zapi.instance:}")
    private String instance;

    @Value("${lepetit.zapi.token:}")
    private String token;

    @Value("${lepetit.zapi.phone:}")
    private String phone;

    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5)).build();

    public void notifyNewOrder(Order order) {
        String msg = buildMessage(order);
        if (instance.isBlank() || token.isBlank()) {
            log.info("Z-API não configurada — pedido {} não notificado.\n{}", order.getCode(), msg);
            return;
        }
        try {
            String url = "https://api.z-api.io/instances/" + instance
                    + "/token/" + token + "/send-text";
            String body = "{\"phone\":\"" + phone + "\",\"message\":" + quote(msg) + "}";
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() >= 300) {
                log.warn("Z-API retornou {} ao notificar pedido {}: {}", res.statusCode(), order.getCode(), res.body());
            } else {
                log.info("Pedido {} notificado no WhatsApp da Flávia", order.getCode());
            }
        } catch (Exception e) {
            log.error("Falha ao notificar pedido {} via Z-API", order.getCode(), e);
        }
    }

    private String buildMessage(Order o) {
        StringBuilder sb = new StringBuilder();
        sb.append("🧁 *Novo pedido no site da Le Petit!*\n\n");
        sb.append("Código: *").append(o.getCode()).append("*\n");
        sb.append("Cliente: ").append(o.getCustomerName());
        if (o.getCustomerPhone() != null && !o.getCustomerPhone().isBlank()) {
            sb.append(" — ").append(o.getCustomerPhone());
        }
        sb.append('\n');
        sb.append("Pagamento: ").append(o.getPaymentMethod().name()).append('\n');
        sb.append("\n*Itens:*\n");
        for (Order.OrderItem it : o.getItems()) {
            sb.append("• ").append(it.getQty()).append("× ").append(it.getProductName());
            if (it.getNote() != null && !it.getNote().isBlank()) sb.append(" (").append(it.getNote()).append(')');
            sb.append('\n');
        }
        sb.append("\n*Total: R$ ").append(String.format("%.2f", o.getTotal())).append("*\n");
        sb.append("Sinal de 50% (Pix): R$ ").append(String.format("%.2f", o.getTotal() * 0.5)).append('\n');
        sb.append("\nRetirada: 24/12 a partir das 15h — Estrada da Saudade.");
        return sb.toString();
    }

    private String quote(String s) {
        // escape mínimo para JSON
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "") + "\"";
    }
}
