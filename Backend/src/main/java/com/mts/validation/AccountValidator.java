package com.mts.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.mts.repository.AccountRepository;

@Component
public class AccountValidator implements ConstraintValidator<ValidAccount, Long> {

    @Autowired
    private AccountRepository accountRepository;

    @Override
    public boolean isValid(Long accountId,
                           ConstraintValidatorContext context) {

        if (accountId == null) {
            return true; // @NotNull will handle null check
        }

        String accountIdStr = String.valueOf(accountId);

        if (accountIdStr.length() != 12) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                    "Account number must be exactly 12 digits"
            ).addConstraintViolation();
            return false;
        }

        // Check if account exists in DB
        if (!accountRepository.existsById(accountId)) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                    "Account does not exist"
            ).addConstraintViolation();
            return false;
        }

        return true;
    }
}
