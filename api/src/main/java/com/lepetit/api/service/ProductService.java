package com.lepetit.api.service;

import com.lepetit.api.domain.Product;
import com.lepetit.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository repository;

    /** Catálogo público: apenas produtos ativos. */
    public List<Product> findActive() {
        return repository.findVisible();
    }

    public List<Product> findAll() {
        return repository.findAll();
    }

    public Product findById(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    public Product save(Product p) {
        if (p.getActive() == null) p.setActive(true);
        if (p.getQuoteOnly() == null) p.setQuoteOnly(false);
        if (p.getId() == null || p.getId().isBlank()) {
            p.setId(generateId(p.getName()));
        }
        return repository.save(p);
    }

    public void delete(String id) {
        repository.deleteById(id);
    }

    private String generateId(String name) {
        String base = name == null ? "produto" : name.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        String id = base + "-" + Long.toString(System.currentTimeMillis() % 100000, 36);
        while (repository.existsById(id)) {
            id = base + "-" + Long.toString(System.currentTimeMillis() % 1000000, 36);
        }
        return id;
    }

    public static class ProductNotFoundException extends RuntimeException {
        public ProductNotFoundException(String id) {
            super("Produto não encontrado: " + id);
        }
    }
}
