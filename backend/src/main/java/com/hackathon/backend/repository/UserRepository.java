package com.hackathon.backend.repository;

import com.hackathon.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByUserIdIgnoreCase(String userId);

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByMobileNumberAndEmailIgnoreCase(String mobileNumber, String email);

    boolean existsByUserIdIgnoreCase(String userId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByAccountNumber(String accountNumber);

    boolean existsByMobileNumber(String mobileNumber);
}
