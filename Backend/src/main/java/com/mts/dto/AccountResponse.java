package com.mts.dto;

import com.mts.entity.User;
import com.mts.enums.AccountStatus;
import java.math.BigDecimal;

public record AccountResponse(
        Long id,
        User user,
        BigDecimal balance,
        AccountStatus status
) {

}
