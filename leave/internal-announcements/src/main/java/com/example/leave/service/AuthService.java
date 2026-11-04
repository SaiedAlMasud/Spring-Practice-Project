package com.example.leave.service;

import com.example.leave.dto.ChangePasswordRequest;
import com.example.leave.dto.LoginRequest;
import com.example.leave.dto.LoginResponse;
import com.example.leave.entity.Employee;
import com.example.leave.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.OffsetDateTime;

@Service
public class AuthService {

    public record LoginResult(LoginResponse response, String refreshToken) {
    }

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final int maxFailedAttempts;
    private final long lockMinutes;
    private final String dummyHash;

    public AuthService(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            @Value("${app.security.max-failed-attempts:5}") int maxFailedAttempts,
            @Value("${app.security.lock-minutes:5}") long lockMinutes) {
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.maxFailedAttempts = maxFailedAttempts;
        this.lockMinutes = lockMinutes;
        this.dummyHash = passwordEncoder.encode("not-a-real-password");
    }

    public LoginResult login(LoginRequest request) {

        Employee employee = employeeRepository
                .findByEmailIgnoreCase(request.getEmail())
                .orElse(null);

        if (employee == null) {
            passwordEncoder.matches(request.getPassword(), dummyHash);
            throw invalidCredentials();
        }

        OffsetDateTime now = OffsetDateTime.now();

        if (employee.getLockedUntil() != null
                && employee.getLockedUntil().isAfter(now)) {
            long minutes = Duration.between(now, employee.getLockedUntil())
                    .toMinutes() + 1;
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Try again in "
                            + minutes + " minute(s)."
            );
        }

        boolean passwordMatches = passwordEncoder.matches(
                request.getPassword(),
                employee.getPassword()
        );

        if (!passwordMatches) {
            recordFailedAttempt(employee, now);
            throw invalidCredentials();
        }

        if (!employee.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is deactivated. Please contact HR."
            );
        }

        if (employee.getFailedLoginAttempts() > 0
                || employee.getLockedUntil() != null) {
            employeeRepository.updateLoginState(employee.getId(), 0, null);
        }

        LoginResponse response = new LoginResponse(
                jwtService.generateToken(employee.getEmail()),
                employee.getEmail(),
                employee.getRole().name(),
                employee.isMustChangePassword()
        );

        String refreshToken = refreshTokenService.create(employee);

        return new LoginResult(response, refreshToken);
    }

    public LoginResponse refresh(String rawRefreshToken) {
        Employee employee = refreshTokenService.validate(rawRefreshToken);

        return new LoginResponse(
                jwtService.generateToken(employee.getEmail()),
                employee.getEmail(),
                employee.getRole().name(),
                employee.isMustChangePassword()
        );
    }

    public void logout(String rawRefreshToken) {
        refreshTokenService.revoke(rawRefreshToken);
    }

    private void recordFailedAttempt(Employee employee, OffsetDateTime now) {
        int attempts = employee.getFailedLoginAttempts() + 1;

        if (attempts >= maxFailedAttempts) {
            employeeRepository.updateLoginState(
                    employee.getId(),
                    0,
                    now.plusMinutes(lockMinutes)
            );
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Account locked for "
                            + lockMinutes + " minutes."
            );
        }

        employeeRepository.updateLoginState(employee.getId(), attempts, null);
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
        );
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        Employee employee = employeeRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), employee.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (passwordEncoder.matches(request.getNewPassword(), employee.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "New password must be different from the current one");
        }

        employee.setPassword(passwordEncoder.encode(request.getNewPassword()));
        employee.setMustChangePassword(false);

        refreshTokenService.revokeAll(employee.getId());
    }

}