-- Use the correct database and schema
USE DATABASE MONEY_TRANSFER_DW;
USE SCHEMA ANALYTICS;

-- Use warehouse for compute
USE WAREHOUSE COMPUTE_WH;

-- 1. Daily Transaction Volume
SELECT
    d.full_date,
    COUNT(*) AS total_transactions,
    SUM(f.amount) AS total_amount
FROM FACT_TRANSACTIONS f
JOIN DIM_DATE d
    ON f.date_key = d.date_key
GROUP BY d.full_date
ORDER BY d.full_date;


-- 2. Most Active Accounts
SELECT
    a.account_id,
    COUNT(*) AS transaction_count
FROM FACT_TRANSACTIONS f
JOIN DIM_ACCOUNT a
    ON f.account_from_key = a.account_key
GROUP BY a.account_id
ORDER BY transaction_count DESC;


-- 3. Success Rate Percentage
SELECT
    ROUND(
        SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
        2
    ) AS success_rate_percentage
FROM FACT_TRANSACTIONS;


-- 4. Peak Transaction Hours
SELECT
    EXTRACT(HOUR FROM t.created_on) AS hour_of_day,
    COUNT(*) AS transaction_count
FROM TRANSACTIONS t
GROUP BY hour_of_day
ORDER BY transaction_count DESC;


-- 5. Average Transfer Amount
SELECT
    ROUND(AVG(amount), 2) AS average_transfer_amount
FROM FACT_TRANSACTIONS;
