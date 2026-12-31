package com.hackathon.backend.repository;

import com.hackathon.backend.entity.CreditScoreHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CreditScoreHistoryRepository extends JpaRepository<CreditScoreHistory, UUID> {

    Optional<CreditScoreHistory> findByApplicationId(UUID applicationId);

    boolean existsByApplicationId(UUID applicationId);
}
