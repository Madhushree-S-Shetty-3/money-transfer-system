package com.mts.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

import com.mts.validation.ValidAccount;

public record TransferRequest(

        @NotNull(message = "From account id is required")
        @ValidAccount
        Long fromAccountId,

        @NotNull(message = "To account id is required")
        @ValidAccount
        Long toAccountId,

        @NotNull(message = "Transfer amount is required")
        @Positive(message = "Transfer amount must be greater than zero")
        @Digits(integer = 15, fraction = 2,
                message = "Amount must have up to 2 decimal places")
        BigDecimal amount

) {
}