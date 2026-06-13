package com.mts.controller;

import com.mts.dto.AccountResponse;
import com.mts.entity.Account;
import com.mts.entity.TransactionLog;
import com.mts.entity.User;
import com.mts.service.AccountService;
import com.mts.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/v1/accounts")
public class AccountController {

    private final AccountService accountService;
    private final UserService userService;

    public AccountController(AccountService accountService, UserService userService) {
        this.accountService = accountService;
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccount(
            @PathVariable("id") Long id) {

        Account account = accountService.getAccount(id);

        AccountResponse response = new AccountResponse(
                account.getId(),
                account.getUser(),
                account.getBalance(),
                account.getStatus()   
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/balance")
    public ResponseEntity<?> getBalance(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(accountService.getBalance(id));
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<TransactionLog>> getTransactions(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(accountService.getTransactions(id));
    }

    @GetMapping("/me")
    public AccountResponse me(Authentication auth) {
        String username = auth.getName(); // usually the username of logged-in user

        // Fetch the User first
        User user = userService.getUserByEmail(username); // or findByUsername

        // Then get the Account by the User object
        Account account = accountService.getAccountByUser(user);

        return new AccountResponse(
                account.getId(),
                account.getUser(),
                account.getBalance(),
                account.getStatus()
        );
    }

}
