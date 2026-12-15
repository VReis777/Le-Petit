package com.lepetit.api.web;

import com.lepetit.api.domain.Visit;
import com.lepetit.api.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class VisitController {

    private final VisitRepository visits;

    public record TrackRequest(String path) {}

    /** Front chama ao navegar; conta 1x por IP único por dia por página. */
    @PostMapping("/api/track")
    public Map<String, String> track(@RequestBody TrackRequest req,
                                     @RequestHeader(value = "X-Forwarded-For", required = false) String xff,
                                     jakarta.servlet.http.HttpServletRequest http) {
        if (req.path() == null || req.path().isBlank() || req.path().length() > 200) {
            return Map.of("status", "ignored");
        }
        String ip = firstIp(xff != null ? xff : http.getRemoteAddr());
        String ipHash = sha256(ip + "|lepetit-salt");
        LocalDate today = LocalDate.now();
        if (!visits.existsByPathAndIpHashAndDate(req.path(), ipHash, today)) {
            visits.save(Visit.builder().path(req.path()).ipHash(ipHash).date(today).build());
        }
        return Map.of("status", "ok");
    }

    /** Somente ADMIN. */
    @GetMapping("/api/stats/visits")
    public Map<String, Object> stats() {
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) throw new org.springframework.security.access.AccessDeniedException("Admin only");

        List<Object[]> byPath = visits.countByPath();
        List<Object[]> byDay = visits.countByDaySince(LocalDate.now().minusDays(29));
        long total = visits.count();

        return Map.of(
                "total", total,
                "byPath", byPath.stream().map(r -> Map.of("path", r[0], "count", r[1])).toList(),
                "byDay", byDay.stream().map(r -> Map.of("date", r[0].toString(), "count", r[1])).toList());
    }

    private String firstIp(String xff) {
        if (xff == null) return "unknown";
        int comma = xff.indexOf(',');
        return (comma > 0 ? xff.substring(0, comma) : xff).trim();
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
