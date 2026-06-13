package com.mts.service;

import java.math.BigDecimal;
import java.util.List;

import com.mts.entity.Account;
import com.mts.entity.TransactionLog;

public interface IAccountService {
	public Account getAccount(Long accountId);
	public Account getActiveAccount(Long accountId);
	public BigDecimal getBalance(Long accountId);
	public List<TransactionLog> getTransactions(Long accountId);
}
