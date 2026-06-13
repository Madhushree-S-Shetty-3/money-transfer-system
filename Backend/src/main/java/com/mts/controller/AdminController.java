package com.mts.controller;

import com.mts.dto.CreateUserRequest;
import com.mts.entity.Account;
import com.mts.entity.User;
import com.mts.enums.AccountStatus;
import com.mts.enums.Role;
import com.mts.repository.AccountRepository;
import com.mts.repository.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static java.util.Arrays.stream;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll()
        .stream()
                .sorted((u1, u2) -> u2.getId().compareTo(u1.getId()))
                .toList();
    }

    @PostMapping("/create-user")
    public String createUser(@Valid @RequestBody CreateUserRequest request) {

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        userRepository.save(user);

        Account account = Account.builder()
                .id(generateAccountNumber())
                .balance(new BigDecimal("0.00"))
                .status(AccountStatus.ACTIVE)
                .user(user)
                .createdOn(LocalDate.now())
                .build();

        accountRepository.save(account);

        return "User and account created successfully";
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
