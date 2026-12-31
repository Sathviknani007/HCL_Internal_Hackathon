package com.hackathon.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "card_products")
public class CardProduct extends BaseEntity {

    @Enumerated(EnumType.STRING)
    @Column(name = "card_type", nullable = false, unique = true, length = 30)
    private CardType cardType;

    @Column(name = "display_name", nullable = false, length = 80)
    private String displayName;

    @Column(name = "required_score", nullable = false, unique = true)
    private Integer requiredScore;

    @Column(name = "credit_limit", nullable = false, precision = 19, scale = 2)
    private BigDecimal creditLimit;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "active", nullable = false)
    private boolean active;
}
