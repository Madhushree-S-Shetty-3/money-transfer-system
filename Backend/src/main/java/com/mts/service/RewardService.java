package com.mts.service;

import com.mts.entity.Account;
import com.mts.entity.Reward;
import com.mts.entity.TransactionLog;
import com.mts.repository.RewardRepository;
import org.springframework.stereotype.Service;
import org.springframework.core.env.Environment;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import java.util.List;
import com.mts.entity.User;
import java.util.stream.Collectors;

@Service
public class RewardService {

    private final RewardRepository rewardRepository;
    private final boolean skipRewards;

    public RewardService(RewardRepository rewardRepository, Environment env) {
        this.rewardRepository = rewardRepository;
        this.skipRewards = env != null && env.acceptsProfiles("test");
    }

    public void grantIfEligible(TransactionLog log, Account fromAccount, Account toAccount) {
        if (skipRewards) return;
        if (log == null || log.getStatus() == null) return;

        if (log.getStatus().name().equals("SUCCESS")
                && log.getAmount() != null
                && log.getAmount().compareTo(new BigDecimal("100")) > 0
                && fromAccount != null
                && toAccount != null
                && fromAccount.getUser() != null
                && toAccount.getUser() != null
                && !fromAccount.getUser().getId().equals(toAccount.getUser().getId())
                && !fromAccount.getId().equals(toAccount.getId()) ) {

            BigDecimal amt = log.getAmount();
            int points = amt.divide(new BigDecimal("100")).intValue();

            if (points > 0) {
                Reward r = Reward.builder()
                        .id(UUID.randomUUID().toString())
                        .user(fromAccount.getUser())
                        .transactionLogId(log.getId())
                        .points(points)
                        .createdOn(Instant.now())
                        .build();

                rewardRepository.save(r);
            }
        }
    }

    public List<Reward> getRewardsForUser(User user) {
        return rewardRepository.findByUser(user);
    }

    public int getTotalPointsForUser(User user) {
        return rewardRepository.findByUser(user).stream()
                .mapToInt(r -> r.getPoints() == null ? 0 : r.getPoints())
                .sum();
    }
}
