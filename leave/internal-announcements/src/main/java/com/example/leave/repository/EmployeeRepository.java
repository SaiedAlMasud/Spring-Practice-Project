package com.example.leave.repository;

import com.example.leave.entity.Employee;
import com.example.leave.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Optional;

public interface EmployeeRepository
    extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByNameIgnoreCase(String name);
    long countByRole(Role role);

    long countByDepartment_IdAndRole(
            Long departmentId,
            Role role
    );

    @Modifying
    @Transactional
    @Query("""
            update Employee e
               set e.failedLoginAttempts = :attempts,
                   e.lockedUntil = :lockedUntil
             where e.id = :id
            """)
    int updateLoginState(
            @Param("id") Long id,
            @Param("attempts") int attempts,
            @Param("lockedUntil") OffsetDateTime lockedUntil
    );
}
