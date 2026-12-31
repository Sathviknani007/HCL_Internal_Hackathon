package com.hackathon.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class SmsOtpService {

    public void sendMobileOtp(String mobileNumber, String otp, String purposeLabel) {
        // Placeholder for SMS gateway integration (e.g., Twilio / AWS SNS)
        log.info("[DEV SMS OTP] To: {} | Purpose: {} | OTP: {}", mobileNumber, purposeLabel, otp);
    }
}
