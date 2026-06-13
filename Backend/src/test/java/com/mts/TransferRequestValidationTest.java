package com.mts;

import com.mts.dto.TransferRequest;
import com.mts.entity.Account;
import com.mts.entity.User;
import com.mts.enums.AccountStatus;
import com.mts.enums.Role;
import com.mts.repository.AccountRepository;
import com.mts.repository.UserRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class TransferRequestValidationTest {

    @Autowired
    private Validator validator;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    private Long account1Id;
    private Long account2Id;

    @BeforeEach
    void setup() {
        accountRepository.deleteAll();
        userRepository.deleteAll();

        // Create users with role
        User user1 = userRepository.save(
                User.builder()
                        .fullName("User One")
                        .email("user1@test.com")
                        .password("pass")
                        .role(Role.USER)
                        .build()
        );

        User user2 = userRepository.save(
                User.builder()
                        .fullName("User Two")
                        .email("user2@test.com")
                        .password("pass")
                        .role(Role.USER)
                        .build()
        );

        // Create accounts with 12-digit IDs (required by validator)
        Account acc1 = accountRepository.save(
                Account.builder()
                        .id(123456789001L)
                        .user(user1)
                        .balance(new BigDecimal("1000"))
                        .status(AccountStatus.ACTIVE)
                        .createdOn(LocalDate.now())
                        .build()
        );

        Account acc2 = accountRepository.save(
                Account.builder()
                        .id(123456789002L)
                        .user(user2)
                        .balance(new BigDecimal("1000"))
                        .status(AccountStatus.ACTIVE)
                        .createdOn(LocalDate.now())
                        .build()
        );

        account1Id = acc1.getId();
        account2Id = acc2.getId();
    }

    @Test
    void testValidRequest() {
        TransferRequest request =
                new TransferRequest(account1Id, account2Id, new BigDecimal("100.00"));

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(request);

        assertTrue(violations.isEmpty(),
                "Valid request should have no violations");
    }

    @Test
    void testInvalidAmount() {
        TransferRequest request =
                new TransferRequest(account1Id, account2Id, new BigDecimal("-50"));

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(request);

        assertFalse(violations.isEmpty(),
                "Negative amount should cause validation error");

        boolean amountError = violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("amount"));

        assertTrue(amountError,
                "Violation should be on amount field");
    }

    @Test
    void testNullFields() {
        TransferRequest request =
                new TransferRequest(null, null, null);

        Set<ConstraintViolation<TransferRequest>> violations =
                validator.validate(request);

        assertEquals(3, violations.size(),
                "All three fields should produce validation errors");
    }
}
