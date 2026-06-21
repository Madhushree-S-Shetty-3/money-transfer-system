-- Keep schema initialization idempotent: do not drop existing tables automatically.

create table if not exists users (
        id bigint not null auto_increment,
        email varchar(255) not null,
        full_name varchar(255) not null,
        password varchar(255) not null,
        role enum ('ADMIN','USER') not null,
        primary key (id),
        unique key UK6dotkott2kjsp8vw4d0m25fb7 (email)
    ) engine=InnoDB;
    
create table if not exists accounts (
        id bigint not null,
        balance decimal(38,2) not null,
        created_on date,
        version integer,
        user_id bigint,
        status enum ('ACTIVE','CLOSED','LOCKED') not null,
        primary key (id),
        unique key UKe4w4av1wrhanry7t6mxt42nou (user_id),
        constraint FKnjuop33mo69pd79ctplkck40n foreign key (user_id) references users (id)
    ) engine=InnoDB;
    
create table if not exists transaction_logs (
        id varchar(36) not null,
        amount decimal(38,2),
        created_on datetime(6) not null,
        from_account_id bigint,
        to_account_id bigint,
        failure_reason varchar(255),
        idempotency_key varchar(255),
        status enum ('FAILED','SUCCESS'),
        primary key (id),
        unique key UKg19j6vvikldwp59bq8pebhi2d (idempotency_key)
    ) engine=InnoDB;


create table if not exists rewards (
        id varchar(36) not null,
        user_id bigint,
        transaction_log_id varchar(36),
        points integer,
        created_on datetime(6) not null,
        primary key (id),
        constraint FK_rewards_user foreign key (user_id) references users (id) on delete cascade
    ) engine=InnoDB;



