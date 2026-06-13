package com.mts.controller;

import com.mts.dto.RewardDto;
import com.mts.dto.RewardSummaryResponse;
import com.mts.entity.Reward;
import com.mts.entity.User;
import com.mts.service.RewardService;
import com.mts.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/v1/rewards")
public class RewardController {

    private final RewardService rewardService;
    private final UserService userService;

    public RewardController(RewardService rewardService, UserService userService) {
        this.rewardService = rewardService;
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<RewardSummaryResponse> myRewards(Authentication auth) {
        String username = auth.getName();
        User user = userService.getUserByEmail(username);

        List<Reward> rewards = rewardService.getRewardsForUser(user);
        int total = rewardService.getTotalPointsForUser(user);

        List<RewardDto> dto = rewards.stream().map(r -> new RewardDto(
                r.getId(), r.getTransactionLogId(), r.getPoints(), r.getCreatedOn()
        )).collect(Collectors.toList());

        return ResponseEntity.ok(new RewardSummaryResponse(total, dto));
    }
}
