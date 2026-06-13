package com.mts.dto;

import java.util.Map;

public record ErrorResponse(
        String errorCode,
        String message,
        Map<String, String> errors
) {
}
