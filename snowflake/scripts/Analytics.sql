-- Use the correct database and schema
USE DATABASE MONEY_TRANSFER_DW;
USE SCHEMA ANALYTICS;

-- Use warehouse for compute
USE WAREHOUSE COMPUTE_WH;

-- Dimension table for account analytics
-- This table is derived from RAW ACCOUNTS
-- and is used for joining in fact tables

CREATE OR REPLACE TABLE DIM_ACCOUNT (
    account_key NUMBER AUTOINCREMENT PRIMARY KEY, -- surrogate key
    account_id STRING,                            -- business key
    user_id STRING,                               -- user owning account
    status STRING,                                -- ACTIVE / LOCKED / CLOSED
    effective_date DATE                           -- account creation date
);


-- Populate DIM_ACCOUNT from RAW ACCOUNTS table
-- One row per account

INSERT INTO DIM_ACCOUNT (
    account_id,
    user_id,
    status,
    effective_date
)
SELECT
    id,
    user_id,
    status,
    created_on
FROM ACCOUNTS;


-- Date dimension for time-based analytics
-- Separates date logic from fact table

CREATE OR REPLACE TABLE DIM_DATE (
    date_key INT PRIMARY KEY,   -- YYYYMMDD
    full_date DATE,
    day INT,
    month INT,
    year INT,
    quarter INT
);


-- Populate DIM_DATE using distinct transaction dates
-- Avoids generating unnecessary dates

INSERT INTO DIM_DATE
SELECT DISTINCT
    TO_NUMBER(TO_CHAR(created_on, 'YYYYMMDD')) AS date_key,
    CAST(created_on AS DATE) AS full_date,
    DAY(created_on),
    MONTH(created_on),
    YEAR(created_on),
    QUARTER(created_on)
FROM TRANSACTIONS;


-- Fact table containing measurable transaction data
-- This is the core analytics table

CREATE OR REPLACE TABLE FACT_TRANSACTIONS (
    transaction_key STRING PRIMARY KEY, -- transaction ID
    account_from_key NUMBER,             -- FK to DIM_ACCOUNT
    account_to_key NUMBER,               -- FK to DIM_ACCOUNT
    date_key INT,                        -- FK to DIM_DATE
    amount NUMBER(10,2),                 -- transaction amount
    status STRING                        -- SUCCESS / FAILED
);


-- One-time historical load from RAW TRANSACTIONS
-- Joins RAW data with DIM tables to create STAR schema

INSERT INTO FACT_TRANSACTIONS
SELECT
    t.id AS transaction_key,

    da_from.account_key AS account_from_key,
    da_to.account_key AS account_to_key,

    TO_NUMBER(TO_CHAR(t.created_on, 'YYYYMMDD')) AS date_key,
    t.amount,
    t.status
FROM TRANSACTIONS t
JOIN DIM_ACCOUNT da_from
    ON t.from_account_id = da_from.account_id
JOIN DIM_ACCOUNT da_to
    ON t.to_account_id = da_to.account_id;


-- Stream captures only NEW rows inserted
-- into RAW TRANSACTIONS table

CREATE OR REPLACE STREAM TRANSACTION_STREAM
ON TABLE TRANSACTIONS;


-- Task runs every 5 minutes
-- Reads from STREAM and merges into FACT table

CREATE OR REPLACE TASK TRANSACTION_PIPELINE
WAREHOUSE = COMPUTE_WH
SCHEDULE = '5 MINUTE'
AS
MERGE INTO FACT_TRANSACTIONS f
USING (
    SELECT
        t.id AS transaction_key,
        da_from.account_key AS account_from_key,
        da_to.account_key AS account_to_key,
        TO_NUMBER(TO_CHAR(t.created_on, 'YYYYMMDD')) AS date_key,
        t.amount,
        t.status
    FROM TRANSACTION_STREAM t
    JOIN DIM_ACCOUNT da_from
        ON t.from_account_id = da_from.account_id
    JOIN DIM_ACCOUNT da_to
        ON t.to_account_id = da_to.account_id
) src
ON f.transaction_key = src.transaction_key
WHEN NOT MATCHED THEN
INSERT (
    transaction_key,
    account_from_key,
    account_to_key,
    date_key,
    amount,
    status
)
VALUES (
    src.transaction_key,
    src.account_from_key,
    src.account_to_key,
    src.date_key,
    src.amount,
    src.status
);


-- Enable scheduled execution
ALTER TASK TRANSACTION_PIPELINE RESUME;

