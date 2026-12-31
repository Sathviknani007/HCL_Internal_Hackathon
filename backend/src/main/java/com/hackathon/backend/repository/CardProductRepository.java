package com.hackathon.backend.repository;

import com.hackathon.backend.entity.CardProduct;
import com.hackathon.backend.entity.CardType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CardProductRepository extends JpaRepository<CardProduct, UUID> {

    Optional<CardProduct> findByRequiredScoreAndActiveTrue(Integer requiredScore);

    Optional<CardProduct> findByCardTypeAndActiveTrue(CardType cardType);

    List<CardProduct> findByActiveTrueOrderByCreditLimitDesc();
}
