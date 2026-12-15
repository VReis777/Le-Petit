package com.lepetit.api.web;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

/**
 * Proxy do chat do site para o n8n (ou LLM). O front envia {message, history}
 * e recebe {reply}. Enquanto N8N_CHAT_WEBHOOK não estiver configurado,
 * retorna resposta didática de fallback.
 */
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    @Value("${lepetit.n8n.chat-webhook:}")
    private String n8nWebhook;

    private final HttpClient http = HttpClient.newHttpClient();

    public record ChatRequest(String message, Object history) {}
    public record ChatResponse(String reply) {}

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest req) {
        if (n8nWebhook == null || n8nWebhook.isBlank()) {
            return new ChatResponse(fallback(req.message()));
        }
        try {
            String body = "{\"message\":" + quote(req.message())
                    + ",\"history\":" + (req.history() != null ? req.history().toString() : "[]") + "}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(n8nWebhook))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> resp = http.send(request, HttpResponse.BodyHandlers.ofString());
            return new ChatResponse(resp.body());
        } catch (Exception e) {
            return new ChatResponse(fallback(req.message()));
        }
    }

    private String quote(String s) {
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    private String fallback(String msg) {
        String t = msg == null ? "" : msg.toLowerCase();
        if (t.contains("prazo") || t.contains("entrega"))
            return "Produtos prontos: até 3 dias úteis. Sob encomenda: 5–15 dias úteis.";
        if (t.contains("3d") || t.contains("stl"))
            return "Envie seu STL na página de cotação para preço automático em minutos.";
        if (t.contains("pagamento") || t.contains("pix"))
            return "Aceitamos Pix, cartão em até 12x e boleto.";
        return "Posso ajudar com prazos, preços, impressão 3D, envio e pagamento!";
    }
}
