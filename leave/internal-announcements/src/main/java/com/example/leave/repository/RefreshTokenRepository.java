package com.example.leave.repository;

import com.example.leave.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Modifying
    @Transactional
    @Query("""
            update RefreshToken t
               set t.revoked = true
             where t.employee.id = :employeeId
               and t.revoked = false
            """)
    int revokeAllForEmployee(@Param("employeeId") Long employeeId);

    @Modifying
    @Transactional
    @Query("delete from RefreshToken t where t.expiresAt < :now")
    int deleteExpired(@Param("now") OffsetDateTime now);
}