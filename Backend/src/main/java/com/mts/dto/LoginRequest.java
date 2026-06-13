package com.mts.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter 
@Setter
public class LoginRequest {

    // EMAIL
    @NotNull(message = "Email cannot be null")
    @NotBlank(message = "Email cannot be empty")
    @Size(max = 30, message = "Email cannot exceed 30 characters")
    @Pattern(
        regexp = "^$|^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$",
        message = "Email format is invalid"
    )
    private String email;


    // PASSWORD
    @NotNull(message = "Password cannot be null")
    @NotBlank(message = "Password cannot be empty")
    @Size(
        min = 8,
        max = 12,
        message = "Password must be between 8 and 12 characters"
    )
    @Pattern(
        regexp = "^$|^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&]+$",
        message = "Password must contain at least one letter and one number"
    )
    private String password;
}