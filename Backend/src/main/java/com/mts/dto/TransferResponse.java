package com.mts.dto;

import java.math.BigDecimal;

public record TransferResponse(
        String transactionId,
        Long fromAccountId,
        Long toAccountId,
        BigDecimal amount,
        String status
) {
}

