package com.mts.repository;

import com.mts.dto.TransferResponse;
import com.mts.entity.TransactionLog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface TransactionLogRepository
        extends JpaRepository<TransactionLog, String> {

    Optional<TransactionLog> findByIdempotencyKey(String idempotencyKey);


    @Query("""
        SELECT t
        FROM TransactionLog t
        WHERE t.fromAccountId = :fromAccountId
           OR t.toAccountId   = :toAccountId
        ORDER BY t.createdOn DESC
    """)
    List<TransactionLog> findByFromAccountIdOrToAccountId(
            @Param("fromAccountId") Long fromAccountId,
            @Param("toAccountId")   Long toAccountId
    );
    
    Page<TransactionLog> findByFromAccountIdOrToAccountId(Long fromAccountId, Long toAccountId, Pageable pageable);
}
