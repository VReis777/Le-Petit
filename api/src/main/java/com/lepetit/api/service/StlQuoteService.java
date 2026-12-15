package com.lepetit.api.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.DataInputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.List;

/**
 * Estimativa de impressão 3D a partir de arquivo STL.
 * Faz parse binário do STL (contagem de triângulos + malha) e estima
 * volume pela divergência de fluxo sobre os triângulos.
 */
@Slf4j
@Service
public class StlQuoteService {

    private static final double FILAMENT_COST_PER_G = 0.08;   // R$/g
    private static final double MACHINE_COST_PER_HOUR = 15.0; // R$/h
    private static final double MARGIN = 1.6;
    private static final double PLA_DENSITY_G_CM3 = 1.24;
    private static final double GRAMS_PER_HOUR = 12.0;         // impressora típica 0.4mm

    @Value("${lepetit.chat.webhook-url:}")
    private String chatWebhookUrl;

    public record QuoteResult(double grams, double hours, double price,
                              double materialCost, double machineCost, List<String> breakdown) {}

    public QuoteResult estimate(MultipartFile file, String material, int infillPercent, String color) {
        byte[] bytes = readBytes(file);
        MeshStats stats = parseStl(bytes);

        // volume sólido em mm³ → cm³
        double volumeCm3 = stats.volumeMm3 / 1000.0;

        // fração de material: paredes sempre existem; infill cobre o interior.
        // aproximacao: 30% do volume e casca, 70% segue o infill.
        double infillFactor = 0.30 + 0.70 * (infillPercent / 100.0);
        double grams = volumeCm3 * PLA_DENSITY_G_CM3 * infillFactor;
        grams *= materialFactor(material);
        grams = Math.max(grams, 2.0);

        // suportes e acabamento: +15% tempo/gramas se cor especial ou resina
        double supportFactor = (color != null && !color.equalsIgnoreCase("incolor")) ? 1.15 : 1.0;
        grams *= supportFactor;

        double hours = grams / GRAMS_PER_HOUR;
        double materialCost = grams * FILAMENT_COST_PER_G;
        double machineCost = hours * MACHINE_COST_PER_HOUR;
        double price = (materialCost + machineCost) * MARGIN;

        List<String> breakdown = List.of(
                "Triângulos na malha: " + stats.triangles,
                "Volume estimado: " + String.format("%.1f", volumeCm3) + " cm³",
                "Filamento " + material + " (" + color + "): ~" + String.format("%.0f", grams) + "g",
                "Tempo estimado: ~" + String.format("%.1f", hours) + "h",
                "Custo material: R$ " + String.format("%.2f", materialCost),
                "Custo máquina: R$ " + String.format("%.2f", machineCost)
        );

        return new QuoteResult(round(grams), round(hours), round(price),
                round(materialCost), round(machineCost), breakdown);
    }

    private double materialFactor(String material) {
        if (material == null) return 1.0;
        return switch (material.toUpperCase()) {
            case "PETG" -> 1.05;
            case "ABS" -> 0.95;
            case "RESINA (SLA)" -> 0.6; // resina usa menos gramas-equivalente
            default -> 1.0; // PLA
        };
    }

    private double round(double v) { return Math.round(v * 100.0) / 100.0; }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (Exception e) {
            throw new IllegalArgumentException("Não foi possível ler o arquivo enviado");
        }
    }

    private record MeshStats(long triangles, double volumeMm3) {}

    private MeshStats parseStl(byte[] data) {
        if (data.length < 84) throw new IllegalArgumentException("Arquivo STL inválido: muito pequeno");

        // ASCII STL começa com "solid"
        String head = new String(data, 0, Math.min(5, data.length));
        if (head.startsWith("solid")) return parseAsciiStl(data);
        return parseBinaryStl(data);
    }

    private MeshStats parseBinaryStl(byte[] data) {
        ByteBuffer bb = ByteBuffer.wrap(data).order(ByteOrder.LITTLE_ENDIAN);
        bb.position(80);
        int triCount = bb.getInt();
        long expected = 84L + (long) triCount * 50L;
        if (expected > data.length) {
            // alguns STLs têm contagem errada; usa o máximo possível
            triCount = (int) ((data.length - 84) / 50);
        }
        double volume = 0;
        bb.position(84);
        for (int i = 0; i < triCount; i++) {
            bb.position(bb.position() + 12); // normal
            double[] v1 = readVertex(bb), v2 = readVertex(bb), v3 = readVertex(bb);
            bb.position(bb.position() + 2); // attr
            volume += signedTetraVolume(v1, v2, v3);
        }
        return new MeshStats(triCount, Math.abs(volume));
    }

    private MeshStats parseAsciiStl(byte[] data) {
        String text = new String(data);
        String[] lines = text.split("\\R");
        java.util.List<double[]> verts = new java.util.ArrayList<>();
        long tris = 0;
        double volume = 0;
        for (String line : lines) {
            String t = line.trim();
            if (t.startsWith("facet")) { tris++; }
            if (t.startsWith("vertex")) {
                String[] p = t.split("\\s+");
                verts.add(new double[]{Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3])});
                if (verts.size() == 3) {
                    volume += signedTetraVolume(verts.get(0), verts.get(1), verts.get(2));
                    verts.clear();
                }
            }
        }
        return new MeshStats(tris, Math.abs(volume));
    }

    private double[] readVertex(ByteBuffer bb) {
        return new double[]{bb.getFloat(), bb.getFloat(), bb.getFloat()};
    }

    /** Volume assinado do tetraedro origem-v1-v2-v3 (divergence theorem). */
    private double signedTetraVolume(double[] a, double[] b, double[] c) {
        return (a[0] * (b[1] * c[2] - b[2] * c[1])
              - a[1] * (b[0] * c[2] - b[2] * c[0])
              + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6.0;
    }
}
