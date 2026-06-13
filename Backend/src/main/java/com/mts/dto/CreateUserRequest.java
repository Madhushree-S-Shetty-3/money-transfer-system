package com.mts.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateUserRequest {

    // FULL NAME
    @NotNull(message = "Full name cannot be null")
    @NotBlank(message = "Full name cannot be empty")
    @Size(min = 3, max = 50, message = "Full name must be between 3 and 50 characters")
    @Pattern(
            regexp = "^[A-Za-z ]+$",
            message = "Full name must contain only letters and spaces"
    )
    private String fullName;


    // EMAIL
    @NotNull(message = "Email cannot be null")
    @NotBlank(message = "Email cannot be empty")
    @Size(max = 30, message = "Email cannot exceed 30 characters")
    @Email(message = "Email format is invalid")
    private String email;


    // PASSWORD
    @NotNull(message = "Password cannot be null")
    @NotBlank(message = "Password cannot be empty")
    @Size(min = 8, max = 12, message = "Password must be between 8 and 12 characters")
    @Pattern(
            regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&]+$",
            message = "Password must contain at least one letter and one number"
    )
    private String password;

}
