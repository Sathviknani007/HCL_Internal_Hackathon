package com.hackathon.backend.repository;

import com.hackathon.backend.entity.CreditCard;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CreditCardRepository extends JpaRepository<CreditCard, UUID> {

    List<CreditCard> findByCustomerUserIdOrderByIssuedAtDesc(UUID userId);

    Optional<CreditCard> findByIdAndCustomerUserId(UUID id, UUID userId);

    Optional<CreditCard> findByApplicationId(UUID applicationId);

    Optional<CreditCard> findByCardNumberHash(String cardNumberHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM CreditCard c WHERE c.cardNumberHash = :hash AND c.customer.user.id = :userId")
    Optional<CreditCard> findByCardNumberHashAndUserIdForUpdate(
            @Param("hash") String cardNumberHash,
            @Param("userId") UUID userId
    );

    boolean existsByCardNumberHash(String cardNumberHash);

    boolean existsByApplicationId(UUID applicationId);
}
