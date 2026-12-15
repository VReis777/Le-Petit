package com.lepetit.api.repository;

import com.lepetit.api.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByCode(String code);

    java.util.List<Order> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String email);
}
