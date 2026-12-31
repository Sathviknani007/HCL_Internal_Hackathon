package com.hackathon.backend.repository;

import com.hackathon.backend.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {

    Optional<Customer> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);

    boolean existsByIdentityDocumentHash(String identityDocumentHash);

    boolean existsByIdentityDocumentHashAndUserIdNot(String identityDocumentHash, UUID userId);
}
