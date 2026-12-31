package com.hackathon.backend.repository;

import com.hackathon.backend.entity.CreditCardApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CreditCardApplicationRepository extends JpaRepository<CreditCardApplication, UUID> {

    Page<CreditCardApplication> findByCustomerUserIdOrderBySubmittedAtDesc(UUID userId, Pageable pageable);

    Optional<CreditCardApplication> findByIdAndCustomerUserId(UUID id, UUID userId);

    Optional<CreditCardApplication> findByIdempotencyKeyAndCustomerUserId(String idempotencyKey, UUID userId);

    boolean existsByApplicationReference(String applicationReference);

    boolean existsByIdempotencyKey(String idempotencyKey);
}
