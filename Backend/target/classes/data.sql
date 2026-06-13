-- Step 1: Insert users if they do not already exist
INSERT IGNORE INTO users (email, full_name, password, role)
VALUES 
    ('user1@gmail.com', 'User One', '$2a$10$DnYtVLcekPR8I13fUDGl.u.68xcjGPghjbaqO3wLW991uILeZUZJK', 'USER'),
    ('user2@gmail.com', 'User Two', '$2a$10$DnYtVLcekPR8I13fUDGl.u.68xcjGPghjbaqO3wLW991uILeZUZJK', 'USER'),
    ('admin@gmail.com', 'System Admin', '$2a$10$hdT.06OCNN/StzTa7Vdc6OeZNEYPZ.eqQTuorchX5SNXbdEdesCqO', 'ADMIN');

-- Step 2: Insert accounts only when they do not already exist
INSERT IGNORE INTO accounts (balance, created_on, version, id, user_id, status)
VALUES
    (10000.00, CURDATE(), 1, 000000000101, 1, 'ACTIVE'),
    (5000.00, CURDATE(), 1, 000000000102, 2, 'ACTIVE'),
    (0.00, CURDATE(), 1, 000000000103, 3, 'ACTIVE');
