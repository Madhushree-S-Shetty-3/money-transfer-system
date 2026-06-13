# money-transfer-system

## Team 4
- Krishnendu M R
- Madhushree S Shetty
- Lalitha Prakash

## 1. Overview

The **Money Transfer System** is a full-stack digital payments application that allows administrators to manage users and enables end users to securely transfer money, view transaction history, and analyze account activity.  

---

## 2. End-User Perspective (Functional View)

### 2.1 Admin Capabilities
- Admin login using **predefined credentials**
- Admin dashboard available after login
- Admin can:
  - Add new users
  - Assign roles (USER)
  - Provide initial credentials to users (assumption: password is shared securely by admin)

---

### 2.2 User Capabilities
- User login using credentials provided by admin
- User dashboard after successful authentication
- User can:
  - View current account balance
  - Transfer money to another account
  - Transfer using **account number** (assumption: user already knows the account number)
  - Select recipient from a dropdown list when the account is recognized
  - View complete transaction history
  - View **credited vs debited** transactions separately
  - View all transactions in a consolidated view
  - View personal profile details
  - Logout securely

---

### 2.3 User Assumptions
- Each user is mapped to at least one account
- Account numbers are known beforehand or selectable from UI
- Password reset and recovery flows are out of scope
- All actions are authenticated and authorized

---

## 3. Developer Perspective (Technical View)

---

## 4. Backend – Spring Boot

### 4.1 General
- Java 17
- Spring Boot 3.x
- REST-based microservice architecture
- Runs **locally only** (no deployment configured)

---

### 4.2 Database
- MySQL used as OLTP database
- Seed data provided for local development
- Separate SQL schema provided for production-like environments
- No cloud deployment; local DB only

---

### 4.3 Java Features Used (Java 8+ / Java 17)
- Lambda expressions
- Functional interfaces
- Streams API (filter, map, collect)
- Optional
- Method references
- Records (where applicable)
- Enhanced switch expressions
- Pattern matching (`instanceof`)
- Text blocks
- Immutable data patterns
  Custom queries defined repository functions
---

### 4.4 Security
- Spring Security with JWT authentication
- Role-based authorization:
  - `ROLE_ADMIN`
  - `ROLE_USER`
- Stateless authentication
- Token validation filter
- Secure password storage (BCrypt)
- Protected REST endpoints

---

### 4.5 Backend Features & Advancements
- Layered architecture (Controller, Service, Repository)
- DTO-based API contracts
- Bean Validation (`@NotNull`, `@Positive`, etc.)
- Centralized exception handling (`@ControllerAdvice`)
- Custom exception hierarchy
- Idempotent transfer handling
- Transaction management (`@Transactional`)
- Optimistic locking for concurrency control
- Profiles (`dev`, `prod`)
- Externalized configuration
- Structured logging
- Pagination support for transaction history

---

### 4.6 AOP (Aspect-Oriented Programming)
- Method execution logging
- Request/response tracing
- Performance timing
- Error logging
- Audit-friendly logs

---

### 4.7 Testing
- JUnit 5
- Unit tests for:
  - Domain logic
  - Service layer
  - Validation rules
- Test coverage for critical business flows
- Mocking where required

---

## 5. Frontend – Angular 17

### 5.1 General
- Angular 17
- TypeScript
- Angular Material UI
- Responsive and user-friendly design

---

### 5.2 Authentication & Authorization
- Login and logout flows
- JWT token storage
- HTTP interceptors for auth headers
- Role-based UI rendering

---

### 5.3 Routing & Guards
- Route-based lazy loading
- Auth guards to protect secured routes
- Separate dashboards for:
  - Admin
  - User
- Unauthorized access redirection

---

### 5.4 UI Features
- Admin dashboard for user management
- User dashboard for account overview
- Transfer screen with validations
- Dropdown-based account selection
- Transaction history screen
- Credit / debit separation views
- Profile view page
- Logout option available globally

### 5.5 Testing (Frontend – Angular 17)

- **Tools**: Jasmine, Karma, Angular TestBed  
- **Coverage**:
  - Component initialization and form validation
  - Authentication and role-based UI rendering
  - Route guards (AuthGuard, RoleGuard)
  - Service logic using mocked HTTP calls

---

## 6. Analytics – Snowflake

### 6.1 Overview
- Analytics layer built using Snowflake
- Batch-style analysis
- Used strictly for reporting and insights

---

### 6.2 Repository Contents
- Snowflake SQL scripts
- CSV files for data loading
- Query outputs and results
- Dimensional model (fact & dimension tables)

---

### 6.3 Analytics Available
- All transactions overview by date
- Daily transaction volume
- Top active accounts
- Average transfer amount
- Transaction success rate
- Failure analysis
- Time-based activity insights

---

## 7. Non-Functional Characteristics

- ACID compliance
- User-friendly design
- Clear separation of concerns
- Secure authentication and authorization
- Deterministic error handling
- Review-ready codebase

---

