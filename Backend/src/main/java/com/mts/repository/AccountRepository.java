package com.mts.repository;

import com.mts.entity.Account;
import com.mts.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {
    java.util.Optional<Account> findByUserEmail(String email);

    Optional<Account> findByUser(User user);
}
