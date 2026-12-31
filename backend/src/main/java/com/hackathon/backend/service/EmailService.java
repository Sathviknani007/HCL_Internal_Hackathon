package com.hackathon.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailHost;
    private final String fromAddress;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${spring.mail.username:no-reply@bankzenith.com}") String fromAddress
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailHost = mailHost;
        this.fromAddress = fromAddress;
    }

    public void sendRegistrationVerificationEmail(String toEmail, String firstName, String emailOtp) {
        String subject = "BankZenith - Verify Your Email Address";
        String body = String.format(
                "Hello %s,%n%nYour BankZenith email verification OTP is: %s%nThis code expires in 10 minutes.%n%nThank you,%nBankZenith Team",
                firstName,
                emailOtp
        );
        sendEmail(toEmail, subject, body);
    }

    public void sendAccountCreatedEmail(String toEmail, String firstName, String userId) {
        String subject = "BankZenith - Account Created Successfully";
        String body = String.format(
                "Hello %s,%n%nYour BankZenith account has been created and verified successfully!%nYour User ID is: %s%nUse this User ID along with your password to log in.%n%nThank you,%nBankZenith Team",
                firstName,
                userId
        );
        sendEmail(toEmail, subject, body);
    }

    public void sendChangePasswordEmail(String toEmail, String firstName, String userId, String resetToken) {
        String subject = "BankZenith - Password Reset Request";
        String body = String.format(
                "Hello %s,%n%nWe received a password reset request for User ID %s.%nUse the following reset token to change your password (valid for 15 minutes):%n%s%n%nIf you did not request this, please ignore this email.%n%nThank you,%nBankZenith Team",
                firstName,
                userId,
                resetToken
        );
        sendEmail(toEmail, subject, body);
    }

    private void sendEmail(String toEmail, String subject, String body) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            log.info("[DEV EMAIL] To: {} | Subject: {} | Body:\n{}", toEmail, subject, body);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress.isBlank() ? "no-reply@bankzenith.com" : fromAddress);
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
        log.info("Sent email '{}' to {}", subject, toEmail);
    }
}
