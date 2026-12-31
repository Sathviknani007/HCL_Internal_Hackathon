package com.hackathon.backend.repository;

import com.hackathon.backend.entity.CreditScore;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CreditScoreRepository extends JpaRepository<CreditScore, UUID> {

    Optional<CreditScore> findByCustomerId(UUID customerId);

    Optional<CreditScore> findByCustomerUserId(UUID userId);

    boolean existsByCustomerId(UUID customerId);
}
