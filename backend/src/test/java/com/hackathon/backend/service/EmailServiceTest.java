package com.hackathon.backend.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EmailServiceTest {

    @Test
    @SuppressWarnings("unchecked")
    void sendCardIssuedEmailSendsSmtpMessageWhenConfigured() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);

        EmailService service = new EmailService(provider, "smtp.gmail.com", "no-reply@bankzenith.com");
        service.sendCardIssuedEmail(
                "asha@example.com",
                "Asha",
                "PLATINUM",
                "**** **** **** 4321",
                "40000.00",
                "USD"
        );

        verify(mailSender).send(any(SimpleMailMessage.class));
    }

    @Test
    @SuppressWarnings("unchecked")
    void sendCardIssuedEmailLogsDevEmailWhenHostBlank() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);

        EmailService service = new EmailService(provider, "", "no-reply@bankzenith.com");
        service.sendCardIssuedEmail(
                "asha@example.com",
                "Asha",
                "GOLD",
                "**** **** **** 1234",
                "20000.00",
                "USD"
        );

        verify(mailSender, never()).send(any(SimpleMailMessage.class));
    }

    @Test
    @SuppressWarnings("unchecked")
    void sendCardIssuedEmailDoesNotThrowWhenSmtpFails() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);
        doThrow(new MailSendException("SMTP unavailable")).when(mailSender).send(any(SimpleMailMessage.class));

        EmailService service = new EmailService(provider, "smtp.gmail.com", "no-reply@bankzenith.com");
        assertDoesNotThrow(() -> service.sendCardIssuedEmail(
                "asha@example.com",
                "Asha",
                "VISA",
                "**** **** **** 9999",
                "10000.00",
                "USD"
        ));
    }
}
