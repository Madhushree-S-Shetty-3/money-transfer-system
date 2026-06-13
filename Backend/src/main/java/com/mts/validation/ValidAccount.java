package com.mts.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = AccountValidator.class)
@Target({ ElementType.FIELD, ElementType.PARAMETER })
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidAccount {

    String message() default "Invalid account";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
