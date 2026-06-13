package com.mts.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardDto {
    private String id;
    private String transactionLogId;
    private Integer points;
    private Instant createdOn;
}
