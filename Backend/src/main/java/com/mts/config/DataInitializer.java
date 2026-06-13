package com.mts.config;

import com.mts.entity.User;
import com.mts.entity.Account;
import com.mts.enums.AccountStatus;
import com.mts.enums.Role;
import com.mts.repository.UserRepository;
import com.mts.repository.AccountRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Profile("dev")
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;

    @Bean
    @Transactional
    CommandLineRunner initData() {
        return args -> {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");

            createUserWithAccount(
                    "aarav.sharma@gmail.com",
                    "Aarav Sharma",
                    "Password@123",
                    Role.USER,
                    "25000",
                    formatter
            );

            createUserWithAccount(
                    "diya.verma@gmail.com",
                    "Diya Verma",
                    "Secure@456",
                    Role.USER,
                    "18000",
                    formatter
            );

            createUserWithAccount(
                    "rahul.menon@gmail.com",
                    "Rahul Menon",
                    "Rahul@789",
                    Role.USER,
                    "32000",
                    formatter
            );

            createUserWithAccount(
                    "sneha.reddy@gmail.com",
                    "Sneha Reddy",
                    "Sneha@123",
                    Role.USER,
                    "15000",
                    formatter
            );

            createUserWithAccount(
                    "admin@mtsbank.com",
                    "System Administrator",
                    "Admin@123",
                    Role.ADMIN,
                    "0",
                    formatter
            );
        };
    }
    private void createUserWithAccount(String email, String fullName, String password, Role role, String balance, DateTimeFormatter formatter) {
        // 1️⃣ Create user if not exists
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User();
            u.setEmail(email);
            u.setFullName(fullName);
            u.setPassword(passwordEncoder.encode(password));
            u.setRole(role);
            User savedUser = userRepository.save(u);
            System.out.println("Created user: " + savedUser.getEmail() + " (ID " + savedUser.getId() + ")");
            return savedUser;
        });

        // 2️⃣ Create account if not exists
        if (accountRepository.findByUser(user).isEmpty()) {
            Account account = new Account();
            account.setId(generateAccountNumber());
            account.setUser(user);
            account.setBalance(new BigDecimal(balance));
            account.setStatus(AccountStatus.ACTIVE);
            account.setCreatedOn(LocalDate.parse("25-12-2024", formatter));

            Account savedAccount = accountRepository.save(account);
            System.out.println("Created account ID " + savedAccount.getId() + " for user " + user.getEmail());
        } else {
            System.out.println("Account already exists for user " + user.getEmail());
        }
    }
    private Long generateAccountNumber() {
        long min = 100000000000L;
        long max = 999999999999L;

        long accountNumber;

        do {
            accountNumber = min + (long)(Math.random() * (max - min));
        } while (accountRepository.existsById(accountNumber));

        return accountNumber;
    }

}
