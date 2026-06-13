package com.mts.service;

import com.mts.entity.Account;
import com.mts.entity.TransactionLog;
import com.mts.entity.User;
import com.mts.enums.AccountStatus;
import com.mts.exception.AccountNotActiveException;
import com.mts.exception.AccountNotFoundException;
import com.mts.repository.AccountRepository;
import com.mts.repository.TransactionLogRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AccountService implements IAccountService{

    private final AccountRepository accountRepository;
    private final TransactionLogRepository transactionLogRepository;

    public AccountService(AccountRepository accountRepository,
                          TransactionLogRepository transactionLogRepository) {
        this.accountRepository = accountRepository;
        this.transactionLogRepository = transactionLogRepository;
    }

    public Account getAccount(Long accountId) {
        return accountRepository.findById(accountId)
                .orElseThrow(() ->
                        new AccountNotFoundException("Account not found: " + accountId));
    }

    public Account getActiveAccount(Long accountId) {
        Account account = getAccount(accountId);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account not active: " + accountId);
        }
        return account;
    }

    public BigDecimal getBalance(Long accountId) {
        return getActiveAccount(accountId).getBalance();
    }

    public List<TransactionLog> getTransactions(Long accountId) {
        return transactionLogRepository
                .findByFromAccountIdOrToAccountId(accountId, accountId);
    }

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    public Account getAccountByUserEmail(String email) {
        return accountRepository.findByUserEmail(email)
                .orElseThrow(() ->
                        new AccountNotFoundException("Account not found for user: " + email));
    }

    public Account getAccountByUser(User user) {
        return accountRepository.findByUser(user)
                .orElseThrow(() ->
                        new AccountNotFoundException("Account not found for user: " + user.getEmail()));
    }
}

