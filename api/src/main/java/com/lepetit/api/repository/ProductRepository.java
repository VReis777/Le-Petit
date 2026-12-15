package com.lepetit.api.repository;

import com.lepetit.api.domain.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, String> {
    /** Produtos visíveis: active=true ou null (legado). */
    @Query("select p from Product p where p.active = true or p.active is null")
    List<Product> findVisible();
}
