package com.hackathon.backend.mapper;

import com.hackathon.backend.dto.creditrating.CreditScoreResponse;
import com.hackathon.backend.entity.CreditScore;
import org.springframework.stereotype.Component;

@Component
public class CreditScoreMapper {

    public CreditScoreResponse toResponse(CreditScore creditScore) {
        return new CreditScoreResponse(
                creditScore.getId(),
                creditScore.getCustomer().getId(),
                creditScore.getScore(),
                creditScore.getSource(),
                creditScore.getReason(),
                creditScore.getRuleVersion(),
                creditScore.getLastApplicationId(),
                creditScore.getEvaluatedAt()
        );
    }
}
