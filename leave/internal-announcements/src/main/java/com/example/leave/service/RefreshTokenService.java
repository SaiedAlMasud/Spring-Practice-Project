package com.example.leave.service;

import com.example.leave.entity.Employee;
import com.example.leave.entity.RefreshToken;
import com.example.leave.repository.RefreshTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepository repository;
    private final long expirationDays;

    public RefreshTokenService(
            RefreshTokenRepository repository,
            @Value("${app.refresh.expiration-days:7}") long expirationDays) {
        this.repository = repository;
        this.expirationDays = expirationDays;
    }

    @Transactional
    public String create(Employee employee) {
        repository.deleteExpired(OffsetDateTime.now());

        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken token = new RefreshToken();
        token.setTokenHash(hash(rawToken));
        token.setEmployee(employee);
        token.setExpiresAt(OffsetDateTime.now().plusDays(expirationDays));
        repository.save(token);

        return rawToken;
    }

    @Transactional(readOnly = true)
    public Employee validate(String rawToken) {
        RefreshToken token = repository.findByTokenHash(hash(rawToken))
                .orElseThrow(this::unauthorized);

        if (token.isRevoked()
                || !token.getExpiresAt().isAfter(OffsetDateTime.now())) {
            throw unauthorized();
        }

        Employee employee = token.getEmployee();
        if (!employee.isActive()) {
            throw unauthorized();
        }

        return employee;
    }

    @Transactional
    public void revoke(String rawToken) {
        repository.findByTokenHash(hash(rawToken))
                .ifPresent(token -> token.setRevoked(true));
    }

    @Transactional
    public void revokeAll(Long employeeId) {
        repository.revokeAllForEmployee(employeeId);
    }

    private ResponseStatusException unauthorized() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Session expired. Please log in again."
        );
    }

    private String hash(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(
                    digest.digest(rawToken.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }
}