package com.hackathon.backend.repository;

import com.hackathon.backend.entity.OtpPurpose;
import com.hackathon.backend.entity.OtpVerification;
import com.hackathon.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, UUID> {

    Optional<OtpVerification> findTopByUserAndPurposeAndConsumedFalseOrderByCreatedAtDesc(
            User user,
            OtpPurpose purpose
    );

    @Modifying
    @Query("UPDATE OtpVerification o SET o.consumed = true WHERE o.user = :user AND o.purpose = :purpose AND o.consumed = false")
    int consumeAllByUserAndPurpose(@Param("user") User user, @Param("purpose") OtpPurpose purpose);
}
