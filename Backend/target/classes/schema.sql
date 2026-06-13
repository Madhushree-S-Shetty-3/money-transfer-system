-- alter table accounts 
-- drop 
-- foreign key FKnjuop33mo69pd79ctplkck40n;

drop table if exists accounts;

drop table if exists transaction_logs;

drop table if exists users;

create table accounts (
        balance decimal(38,2) not null,
        created_on date,
        version integer,
        id bigint not null,
        user_id bigint,
        status enum ('ACTIVE','CLOSED','LOCKED') not null,
        primary key (id)
    ) engine=InnoDB;
    
create table transaction_logs (
        amount decimal(38,2),
        created_on datetime(6) not null,
        from_account_id bigint,
        to_account_id bigint,
        id varchar(36) not null,
        failure_reason varchar(255),
        idempotency_key varchar(255),
        status enum ('FAILED','SUCCESS'),
        primary key (id)
    ) engine=InnoDB;
    
create table users (
        id bigint not null auto_increment,
        email varchar(255) not null,
        full_name varchar(255) not null,
        password varchar(255) not null,
        role enum ('ADMIN','USER') not null,
        primary key (id)
    ) engine=InnoDB;
    
alter table accounts 
       add constraint UKe4w4av1wrhanry7t6mxt42nou unique (user_id);
       
alter table transaction_logs 
       add constraint UKg19j6vvikldwp59bq8pebhi2d unique (idempotency_key);
       
alter table users 
       add constraint UK6dotkott2kjsp8vw4d0m25fb7 unique (email);
       
alter table accounts 
       add constraint FKnjuop33mo69pd79ctplkck40n 
       foreign key (user_id) 
       references users (id);
       

    
    
