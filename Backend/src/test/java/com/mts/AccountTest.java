package com.mts;

import com.mts.entity.Account;
import com.mts.entity.User;
import com.mts.enums.AccountStatus;
import com.mts.exception.InsufficientBalanceException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class AccountTest {

    private Account account;

    @BeforeEach
    void setUp() {

        // Create dummy user
        User user = User.builder()
                .id(1L)
                .fullName("Test User")
                .email("test@example.com")
                .password("password")
                .build();

        // Create account linked to user
        account = Account.builder()
                .id(1L)
                .user(user)
                .balance(new BigDecimal("1000"))
                .status(AccountStatus.ACTIVE)
                .version(0)
                .createdOn(LocalDate.now())
                .build();
    }

    /* testDebit_Success */
    @Test
    void testDebit_Success() {
        account.debit(new BigDecimal("200"));

        assertEquals(new BigDecimal("800"), account.getBalance());
    }

    /* testDebit_InsufficientBalance */
    @Test
    void testDebit_InsufficientBalance() {
        assertThrows(InsufficientBalanceException.class, () ->
                account.debit(new BigDecimal("2000")));
    }

    /* testCredit_Success */
    @Test
    void testCredit_Success() {
        account.credit(new BigDecimal("500"));

        assertEquals(new BigDecimal("1500"), account.getBalance());
    }
}
