package com.hackathon.backend.repository;

import com.hackathon.backend.entity.PinCredential;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface PinCredentialRepository extends JpaRepository<PinCredential, UUID> {

    Optional<PinCredential> findByCardId(UUID cardId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM PinCredential p WHERE p.card.id = :cardId")
    Optional<PinCredential> findByCardIdForUpdate(@Param("cardId") UUID cardId);
}
