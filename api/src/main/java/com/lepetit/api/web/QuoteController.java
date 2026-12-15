package com.lepetit.api.web;

import com.lepetit.api.service.StlQuoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/quotes/3d")
@RequiredArgsConstructor
public class QuoteController {

    private final StlQuoteService service;

    @PostMapping(consumes = "multipart/form-data")
    public StlQuoteService.QuoteResult estimate(
            @RequestPart("file") MultipartFile file,
            @RequestParam(defaultValue = "PLA") String material,
            @RequestParam(defaultValue = "20") int infill,
            @RequestParam(defaultValue = "colorido") String color) {
        try {
            return service.estimate(file, material, Math.max(5, Math.min(100, infill)), color);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }
}
