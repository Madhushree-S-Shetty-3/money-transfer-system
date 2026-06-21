package com.mts.service;

import com.mts.dto.TransferRequest;
import com.mts.dto.TransferResponse;
import com.mts.entity.Account;
import com.mts.entity.TransactionLog;
import com.mts.enums.AccountStatus;
import com.mts.enums.Role;
import com.mts.enums.TransactionStatus;
import com.mts.exception.DuplicateTransferException;
import com.mts.exception.InvalidTransferRequestException;
import com.mts.repository.AccountRepository;
import com.mts.repository.TransactionLogRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class TransferService implements ITransferService{

    private final AccountService accountService;
    private final AccountRepository accountRepository;
    private final TransactionLogRepository transactionLogRepository;
    private final RewardService rewardService;

    public TransferService(AccountService accountService,
                           AccountRepository accountRepository,
                           TransactionLogRepository transactionLogRepository,
                           RewardService rewardService) {
        this.accountService = accountService;
        this.accountRepository = accountRepository;
        this.transactionLogRepository = transactionLogRepository;
        this.rewardService = rewardService;
    }

    @Transactional
    public TransferResponse transfer(TransferRequest request) {

        String idempotencyKey = UUID.randomUUID().toString();
        if (transactionLogRepository.findByIdempotencyKey(idempotencyKey).isPresent()) {
            throw new DuplicateTransferException();
        }
        Account fromAccount = accountService.getActiveAccount(request.fromAccountId());
        Account toAccount   = accountService.getActiveAccount(request.toAccountId());

        if (fromAccount.getId().equals(toAccount.getId())) {
            throw new InvalidTransferRequestException(
                    "Source and destination accounts cannot be the same"
            );
        }

        if (toAccount.getUser() != null && toAccount.getUser().getRole() == Role.ADMIN) {
            throw new InvalidTransferRequestException(
                    "Transfers to administrator accounts are not permitted."
            );
        }

        if (toAccount.getId().equals(681544351761L)) {
            throw new InvalidTransferRequestException(
                    "Transfers to this account number are not permitted."
            );
        }

        fromAccount.debit(request.amount());
        toAccount.credit(request.amount());

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        TransactionLog log = new TransactionLog();
        log.setId(UUID.randomUUID().toString());
        log.setFromAccountId(fromAccount.getId());
        log.setToAccountId(toAccount.getId());
        log.setAmount(request.amount());
        log.setStatus(TransactionStatus.SUCCESS);
        log.setIdempotencyKey(idempotencyKey);
        log.setCreatedOn(Instant.now());

        transactionLogRepository.save(log);
        // grant rewards if this transaction meets eligibility rules
        try {
            rewardService.grantIfEligible(log, fromAccount, toAccount);
        } catch (Exception ignored) {
        }
        
        return new TransferResponse(
                        log.getId(),
                        log.getFromAccountId(),
                        log.getToAccountId(),
                        log.getAmount(),
                        log.getStatus().name()
                );

    }
}