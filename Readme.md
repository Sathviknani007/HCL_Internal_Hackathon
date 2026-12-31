# Credit Card Application — HCL Internal Hackathon

A Java Full Stack Credit Card Application built with **Spring Boot (Java 21)**, **PostgreSQL**, **Flyway**, and **React + TypeScript (Vite)** as a **modular monolith**.

This README is the **single source of truth** for the repository (`HCL_Internal_Hackathon`). Every developer—Authentication Backend, Business Backend, and Frontend—follows the architecture, naming conventions, database schema, and API contracts documented here.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Current Implementation Status](#2-current-implementation-status)
3. [Technology Stack](#3-technology-stack)
4. [Team Responsibility Matrix](#4-team-responsibility-matrix)
5. [System Architecture](#5-system-architecture)
6. [Repository & Backend Folder Architecture](#6-repository--backend-folder-architecture)
7. [Authentication / Business Integration Contract](#7-authentication--business-integration-contract)
8. [Business Module Implementation Plan](#8-business-module-implementation-plan)
9. [Database Design & ER Diagram](#9-database-design--er-diagram)
10. [API Endpoint Documentation](#10-api-endpoint-documentation)
11. [Naming Conventions](#11-naming-conventions)
12. [Environment Variables & Configuration](#12-environment-variables--configuration)
13. [Local Development & Testing Instructions](#13-local-development--testing-instructions)
14. [Docker & Infrastructure](#14-docker--infrastructure)
15. [Git Workflow & Collaboration Rules](#15-git-workflow--collaboration-rules)
16. [Unresolved Decisions Requiring Team Confirmation](#16-unresolved-decisions-requiring-team-confirmation)

---

## 1. Project Overview

The Credit Card Application streamlines the end-to-end lifecycle of issuing a credit card:

1. **New Credit Card Application** — Capture customer profile, employment details, and identity document information; validate fields; persist application; track status.
2. **Customer Credit Rating** — Retrieve an existing credit score if available, or calculate and persist a score using the team's agreed rating rules.
3. **Approval / Additional Document Request** — Evaluate credit score to determine card tier/limit (`Platinum $40,000`, `Gold $20,000`, `Visa $10,000`) or request additional documents (`Score 50`).
4. **Credit Card Generation** — Generate a unique card number and secure initial (first-time) PIN for approved applications, preventing duplicate card issuance.
5. **First-Time PIN Setup & Change** — Validate card number, initial PIN, identity document ID, and new PIN confirmation; securely store the new hashed PIN; prevent reuse of the initial PIN.
6. **Audit Logging** — Record application submission, score evaluation, approval decision, card generation, and PIN changes without ever logging passwords, PINs, tokens, or full card numbers.

---

## 2. Current Implementation Status

Statuses are verified directly against the repository source code (`ad54b6b` + `f8f71c1`).

| Area / Module | Owner | Status | Notes |
|---|---|---|---|
| Spring Boot 3.4.3 / Java 21 foundation (`pom.xml`, profiles, Docker, Swagger) | Shared | **Implemented & verified** | `mvn test` passes (40 main classes, 1 test class). |
| Auth Entities (`User`, `RefreshToken`, `Role`) & `V1__init_auth_schema.sql` | Member 1 (Auth) | **Implemented & verified** | Compiled & migrated via Flyway on startup (DB runtime not yet verified without `.env`). |
| Auth APIs (`/api/v1/auth/*`), JWT access tokens, rotating refresh tokens | Member 1 (Auth) | **Implemented (not runtime-verified)** | Requires PostgreSQL, Redis, and `.env` to run end-to-end. |
| Health API (`/api/v1/health` & `/actuator/health`) | Shared | **Implemented (not runtime-verified)** | Returns `{ "status": "UP" }`. |
| Redis Caching & Lua Rate Limiting | Shared | **Configured (optional)** | Fail-open fallback in `RateLimiterService`. |
| WebSocket (STOMP over SockJS at `/ws`) | Shared | **Configured (optional)** | No business message handlers implemented yet. |
| **Customer Module** (`customers`) | Member 2 (Business) | **Planned** | Not yet implemented. |
| **Application Module** (`credit_card_applications`) | Member 2 (Business) | **Planned** | Not yet implemented. |
| **Credit Rating Module** (`credit_scores`) | Member 2 (Business) | **Planned** | Scoring overlap rules awaiting team confirmation. |
| **Card Approval & Generation Module** (`credit_cards`) | Member 2 (Business) | **Planned** | Not yet implemented. |
| **PIN Module** (`pin_credentials`) | Member 2 (Business) | **Planned** | Not yet implemented. |
| **Audit Module** (`audit_logs`) | Member 2 (Business) | **Planned** | Not yet implemented. |
| **Frontend UI** (`Frontend/`) | Members 3+ (Frontend) | **Starter template only** | Currently default Vite + vanilla TypeScript template (`vite ^8.4.5`). React, Tailwind CSS, Router, TanStack Query, and Zustand are **not yet installed**. |

---

## 3. Technology Stack

### Backend (Verified from `backend/pom.xml`)
- **Java 21** & **Spring Boot 3.4.3**
- **Spring Security** (stateless JWT + BCrypt strength 12)
- **JJWT `0.12.6`** (access tokens) + SHA-256 hashed opaque refresh tokens
- **Spring Data JPA + Hibernate** (`open-in-view: false`, `ddl-auto: validate`)
- **PostgreSQL 16** & **Flyway** (`flyway-core`, `flyway-database-postgresql`)
- **SpringDoc OpenAPI `2.8.5`** (Swagger UI)
- **Maven**
- **Docker & Docker Compose**
- **Optional (already configured, keep optional unless required):** Redis 7 (caching & rate limiting), WebSocket (STOMP/SockJS)

### Frontend (Verified from `Frontend/package.json`)
- **Current state:** Vite `^8.4.5`, TypeScript `~7.1.2` (vanilla TS starter template)
- **Target team stack (planned):** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand (to be installed by Frontend team)

---

## 4. Team Responsibility Matrix

| Developer | Ownership | May Create / Modify | Must NOT Modify Without Coordination |
|---|---|---|---|
| **Member 1 — Auth Backend** | Registration, login, password hashing, JWT access/refresh tokens, Spring Security, filters, authorization | `controller/AuthController`, `service/AuthService`, `service/RefreshTokenService`, `security/*`, `entity/{User,RefreshToken,Role}`, `repository/{User,RefreshToken}Repository`, `dto/{Login,Register,RefreshToken}Request`, `dto/{Auth,User}Response`, `V1__init_auth_schema.sql` | Business packages/tables (`customers`, `credit_card_applications`, `credit_scores`, `credit_cards`, `pin_credentials`, `audit_logs`) |
| **Member 2 — Business Backend** | Customer management, credit card applications, credit rating, approval/doc-request decisions, card generation, first-time PIN setup & change, audit logging | New business classes/packages & `V2__*.sql`+ migrations for domain tables | Auth classes, `SecurityConfig.java`, `V1__init_auth_schema.sql`, `Frontend/` |
| **Members 3+ — Frontend** | React UI, auth pages, application form, status tracking, credit score view, card details view, PIN setup UI, API client integration | Everything inside `Frontend/` | `backend/` files and Flyway migrations |
| **Shared (PR review required)** | `pom.xml`, `application*.yml`, `docker-compose.yml`, `GlobalExceptionHandler.java`, `OpenApiConfig.java`, `CorsConfig.java`, `AppConstants.java`, root `Readme.md` | Via PR reviewed by affected owners | Direct unreviewed edits |

---

## 5. System Architecture

The backend is structured as a **modular monolith** inside `backend/`. Authentication and business modules share the same Spring Boot application, PostgreSQL database, and Spring Security filter chain.

```mermaid
flowchart LR
    FE["Frontend (React + TypeScript + Vite)\nhttp://localhost:5173"]
    SEC["Spring Security Filter Chain\nRateLimitingFilter -> JwtAuthenticationFilter"]
    AUTH["Auth Module (Member 1)\n/api/v1/auth/**"]
    BIZ["Business Modules (Member 2)\n/api/v1/customers, /applications,\n/credit-scores, /cards, /pin, /audit"]
    DB[("PostgreSQL 16\nFlyway V1 (Auth) + V2 (Business)")]
    REDIS[("Redis 7 (Optional)\nCache & Rate Limiting")]

    FE -->|"HTTPS / REST + Bearer JWT"| SEC
    SEC --> AUTH
    SEC --> BIZ
    AUTH --> DB
    BIZ --> DB
    SEC -.->|"Optional"| REDIS
```

### Authentication & Protected Business Request Flow

```mermaid
sequenceDiagram
    participant U as Frontend (User)
    participant A as AuthController
    participant S as JwtAuthenticationFilter
    participant B as Business Controller
    participant DB as PostgreSQL

    U->>A: POST /api/v1/auth/login (email, password)
    A->>DB: Verify user & BCrypt password
    A-->>U: accessToken (JWT) + refreshToken (opaque)

    U->>S: GET /api/v1/applications (Authorization: Bearer <accessToken>)
    S->>S: Validate JWT signature, issuer, expiry & type="access"
    S->>B: Populate SecurityContext with UserPrincipal (id, email, role)
    B->>DB: Resolve Customer via customers.user_id = principal.id
    B-->>U: ApiResponse<T>
```

---

## 6. Repository & Backend Folder Architecture

### Current Repository Layout

```text
HCL_Internal_Hackathon/
├── Frontend/                     # Existing frontend (currently Vite + TS starter)
├── backend/                      # Spring Boot 3.4.3 / Java 21 backend
│   ├── .env.example
│   ├── .gitignore
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── pom.xml
│   ├── README.md                 # Backend-specific quick start
│   └── src/
│       ├── main/
│       │   ├── java/com/hackathon/backend/
│       │   │   ├── BackendApplication.java
│       │   │   ├── config/       # CorsConfig, OpenApiConfig, RedisConfig, RateLimitProperties, WebSocketConfig
│       │   │   ├── controller/   # AuthController (Member 1), HealthController (Shared)
│       │   │   ├── dto/          # ApiResponse, ErrorResponse, Auth/User DTOs
│       │   │   ├── entity/       # BaseEntity, User, Role, RefreshToken
│       │   │   ├── exception/    # ApiException, BadRequest/Conflict/NotFound/Unauthorized, GlobalExceptionHandler
│       │   │   ├── repository/   # UserRepository, RefreshTokenRepository
│       │   │   ├── security/     # SecurityConfig, JwtService, JwtAuthenticationFilter, UserPrincipal, RateLimitingFilter
│       │   │   ├── service/      # AuthService, RefreshTokenService, RateLimiterService
│       │   │   └── util/         # AppConstants, TokenHashUtils
│       │   └── resources/
│       │       ├── application.yml
│       │       ├── application-dev.yml
│       │       ├── application-prod.yml
│       │       └── db/migration/
│       │           └── V1__init_auth_schema.sql   # Owned by Member 1 — DO NOT MODIFY
│       └── test/
│           ├── java/com/hackathon/backend/util/TokenHashUtilsTest.java
│           └── resources/application-test.yml
└── Readme.md                     # This file (single source of truth)
```

### Recommended Placement for Business Backend (Member 2)

To match the existing layer-based package structure without refactoring Member 1's code, add new business classes inside the existing top-level packages (with clear prefixes/naming) and keep all new database tables in `V2__init_credit_card_schema.sql`:

| Layer | Business Classes to Add (Planned) |
|---|---|
| `entity/` | `Customer`, `CreditCardApplication`, `CreditScore`, `CreditCard`, `PinCredential`, `AuditLog`, plus enums (`ApplicationStatus`, `CardTier`, `IdentityDocumentType`, `AuditAction`, `EmploymentType`) |
| `repository/` | `CustomerRepository`, `CreditCardApplicationRepository`, `CreditScoreRepository`, `CreditCardRepository`, `PinCredentialRepository`, `AuditLogRepository` |
| `dto/` | `CustomerRequest`, `CustomerResponse`, `CreditCardApplicationRequest`, `CreditCardApplicationResponse`, `CreditScoreResponse`, `ApprovalDecisionRequest`, `CreditCardResponse`, `PinSetupRequest`, `AuditLogResponse` |
| `service/` | `CustomerService`, `CreditCardApplicationService`, `CreditRatingService`, `CardApprovalService`, `CreditCardService`, `PinCredentialService`, `AuditLogService` |
| `controller/` | `CustomerController`, `CreditCardApplicationController`, `CreditScoreController`, `CreditCardController`, `PinController`, `AuditLogController` |
| `db/migration/` | `V2__init_credit_card_schema.sql` (new tables only; never modify `V1__init_auth_schema.sql`) |

---

## 7. Authentication / Business Integration Contract

1. **No duplicate auth or JWT validation:** Business services and controllers must **never** parse JWTs directly or create new `User` / `RefreshToken` entities.
2. **Obtaining authenticated identity:** Business controllers obtain the logged-in user directly from Spring Security:
   ```java
   @AuthenticationPrincipal UserPrincipal principal
   ```
   Key fields already exposed by `UserPrincipal`:
   - `principal.getId()` → `UUID` (matches `users.id`)
   - `principal.getEmail()` → `String` (`getUsername()` returns email)
   - `principal.getDisplayUsername()` → `String`
   - `principal.getAuthorities()` → `ROLE_USER` or `ROLE_ADMIN`
3. **Shared User ↔ Customer mapping:** `customers.user_id` is a `UUID` unique foreign key referencing `users.id` (`1:1`). When an authenticated user submits an application or accesses their profile, look up `Customer` by `user_id = principal.getId()` (creating it on first profile/application submission if not yet present).
4. **Shared SecurityConfig:** All endpoints outside the explicit `permitAll()` list in `SecurityConfig.java` already require authentication (`anyRequest().authenticated()`). Admin-only endpoints (e.g., manual approval overrides, viewing all audit logs) should use `@PreAuthorize("hasRole('ADMIN')")` (enabled via `@EnableMethodSecurity` already present in `SecurityConfig`).
5. **Standard Response Envelope:** All controllers wrap responses in `ApiResponse<T>`:
   ```json
   {
     "success": true,
     "message": "Success",
     "data": {},
     "timestamp": "2026-12-31T05:00:00Z"
   }
   ```
   Errors are returned by `GlobalExceptionHandler` using `ErrorResponse`:
   ```json
   {
     "status": 400,
     "error": "Bad Request",
     "message": "Validation failed",
     "path": "/api/v1/applications",
     "timestamp": "2026-12-31T05:00:00Z",
     "validationErrors": { "field": "error message" }
   }
   ```

---

## 8. Business Module Implementation Plan

### A. Application Module
- Capture basic customer details (full name, date of birth, phone, address).
- Capture employment details (employer name, employment type, monthly/annual income, existing credit cards count/flag).
- Capture identity document information (document type and document ID).
- Validate all fields with Jakarta Validation (`@NotBlank`, `@Positive`, `@Past`, `@Size`, `@Pattern`).
- Persist application linked to `customers.id` with initial status `SUBMITTED`.
- Track lifecycle statuses: `SUBMITTED` → `UNDER_REVIEW` → `APPROVED` | `ADDITIONAL_DOCUMENTS_REQUIRED` | `REJECTED`.

### B. Credit Rating Module
- Check `credit_scores` for an existing score for the customer.
- If present, retrieve and return it (or recalculate if team confirms periodic refresh).
- Otherwise calculate score based on agreed salary and existing-card rules (see [Open Decisions](#16-unresolved-decisions-requiring-team-confirmation) for overlapping condition precedence).
- Persist/update `credit_scores` and record an `AUDIT` entry.

### C. Card Approval & Generation Module
| Credit Score | Decision | Card Tier | Credit Limit |
|---|---|---|---|
| `500` | `APPROVED` | `PLATINUM` | `$40,000` |
| `300` | `APPROVED` | `GOLD` | `$20,000` |
| `150` | `APPROVED` | `VISA` | `$10,000` |
| `50` | `ADDITIONAL_DOCUMENTS_REQUIRED` | — | — |

- For `APPROVED` applications:
  - Generate a unique card number (Luhn-valid, uniqueness enforced by DB constraint).
  - Store **masked** display number (`**** **** **** 1234`) + encrypted/hashed lookup value for PIN verification (exact storage strategy to be confirmed).
  - Generate a secure 4-digit first-time PIN, store only its BCrypt hash in `pin_credentials` with `is_initial_pin = true`, and return it **once** in the issuance response (never logged or stored in plaintext).
  - Enforce **one card per approved application** (`UNIQUE(application_id)`) to prevent duplicate generation.

### D. PIN Module
- Validate card number matches an active issued card belonging to the authenticated customer.
- Validate submitted initial PIN against stored BCrypt hash.
- Validate identity document ID matches the customer's record.
- Validate new PIN format (4 digits) and confirmation match.
- Reject if new PIN equals the initial PIN (prevent reuse).
- Hash and save new PIN, set `is_initial_pin = false`, increment `pin_change_count`, and record `pin_changed_at`.
- Create an audit entry (never store old/new PIN values).

### E. Audit Module
- Append-only `audit_logs` table recording:
  - `APPLICATION_SUBMITTED`
  - `CREDIT_SCORE_EVALUATED`
  - `APPROVAL_DECISION_RECORDED`
  - `ADDITIONAL_DOCUMENTS_REQUESTED`
  - `CREDIT_CARD_GENERATED`
  - `PIN_SETUP_COMPLETED`
  - `PIN_CHANGED`
- **Strict redaction rule:** Never store passwords, PINs, JWT/refresh tokens, or full unmasked card numbers in `audit_logs` or application logs.

---

## 9. Database Design & ER Diagram

`V1__init_auth_schema.sql` (**Implemented, Member 1**) owns `users` and `refresh_tokens`.
`V2__init_credit_card_schema.sql` (**Planned, Member 2**) will add the 6 domain tables below without duplicating or altering `users`.

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "has"
    users ||--o| customers : "maps 1:1"
    customers ||--o| credit_scores : "has"
    customers ||--o{ credit_card_applications : "submits"
    credit_card_applications ||--o| credit_cards : "issues (max 1)"
    credit_cards ||--|| pin_credentials : "secured by"
    users ||--o{ audit_logs : "actor"

    users {
        uuid id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar role
        boolean enabled
        timestamptz created_at
        timestamptz updated_at
    }

    refresh_tokens {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        timestamptz expires_at
        boolean revoked
        timestamptz created_at
        timestamptz updated_at
    }

    customers {
        uuid id PK
        uuid user_id FK "UNIQUE"
        varchar full_name
        date date_of_birth
        varchar phone
        varchar address
        varchar identity_doc_type
        varchar identity_doc_id UK
        timestamptz created_at
        timestamptz updated_at
    }

    credit_card_applications {
        uuid id PK
        uuid customer_id FK
        varchar employment_type
        varchar employer_name
        numeric annual_income
        boolean has_existing_card
        integer existing_card_count
        integer evaluated_score
        varchar status
        varchar decision_notes
        timestamptz created_at
        timestamptz updated_at
    }

    credit_scores {
        uuid id PK
        uuid customer_id FK "UNIQUE"
        integer score
        varchar calculation_source
        timestamptz evaluated_at
        timestamptz created_at
        timestamptz updated_at
    }

    credit_cards {
        uuid id PK
        uuid application_id FK "UNIQUE"
        uuid customer_id FK
        varchar card_number_hash UK
        varchar masked_card_number
        varchar last_four
        varchar card_tier
        numeric credit_limit
        varchar expiry_month_year
        varchar status
        timestamptz issued_at
        timestamptz created_at
        timestamptz updated_at
    }

    pin_credentials {
        uuid id PK
        uuid card_id FK "UNIQUE"
        varchar pin_hash
        boolean is_initial_pin
        integer failed_attempts
        timestamptz locked_until
        timestamptz pin_changed_at
        timestamptz created_at
        timestamptz updated_at
    }

    audit_logs {
        uuid id PK
        uuid actor_user_id FK "nullable for system"
        varchar entity_type
        uuid entity_id
        varchar action
        text summary
        timestamptz created_at
    }
```

### Flyway Migration Coordination
- `V1__init_auth_schema.sql` — **Committed (Member 1). Never modify.**
- `V2__init_credit_card_schema.sql` — **Planned (Member 2).** Creates `customers`, `credit_card_applications`, `credit_scores`, `credit_cards`, `pin_credentials`, `audit_logs` plus indexes and constraints.
- Future schema changes must always be added as a new versioned file (`V3__...`, `V4__...`). Coordinate version numbers in team chat before opening a PR.

---

## 10. API Endpoint Documentation

Base URL (local): `http://localhost:8080`
Swagger UI (`dev` profile): `http://localhost:8080/swagger-ui.html`

### Implemented Endpoints

| Method | Endpoint | Auth | Purpose | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Basic service health check | `200` |
| `GET` | `/actuator/health` | Public | Spring Boot Actuator health | `200`, `503` |
| `POST` | `/api/v1/auth/register` | Public | Register user (`username`, `email`, `password`) | `201`, `400`, `409` |
| `POST` | `/api/v1/auth/login` | Public | Login (`email`, `password`) → returns token pair | `200`, `400`, `401` |
| `POST` | `/api/v1/auth/refresh` | Public | Rotate refresh token → new token pair | `200`, `400`, `401` |
| `POST` | `/api/v1/auth/logout` | Public | Revoke refresh token | `200`, `400` |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Get current authenticated user | `200`, `401`, `404` |

### Planned Business API Contracts (Member 2)

> Not yet implemented. Frontend and backend teams should confirm exact field names before coding.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/customers/me` | Bearer JWT | Get authenticated customer profile |
| `PUT` | `/api/v1/customers/me` | Bearer JWT | Create or update customer profile & identity document |
| `POST` | `/api/v1/applications` | Bearer JWT | Submit a new credit card application |
| `GET` | `/api/v1/applications/me` | Bearer JWT | List current customer's applications |
| `GET` | `/api/v1/applications/{applicationId}` | Bearer JWT | Get application details & status (owner or `ADMIN`) |
| `POST` | `/api/v1/applications/{applicationId}/evaluate` | Bearer JWT | Trigger credit rating & approval decision |
| `GET` | `/api/v1/credit-scores/me` | Bearer JWT | Get current customer's credit score |
| `POST` | `/api/v1/cards/issue/{applicationId}` | Bearer JWT | Generate unique card & initial PIN for an approved application |
| `GET` | `/api/v1/cards/me` | Bearer JWT | List masked credit cards owned by current customer |
| `POST` | `/api/v1/pin/setup` | Bearer JWT | First-time PIN setup / change (validates card number, initial PIN, identity doc ID, new PIN + confirm) |
| `GET` | `/api/v1/audit-logs` | Bearer JWT (`ADMIN`) | Paginated audit trail (filter by `entityType`, `entityId`, `action`) |
| `GET` | `/api/v1/audit-logs/me` | Bearer JWT | Current customer's own audit events |

---

## 11. Naming Conventions

| Layer | Rule | Example |
|---|---|---|
| Java Packages | lowercase | `com.hackathon.backend.service` |
| Java Classes / Enums | PascalCase | `CreditCardApplication` |
| Methods & Variables | camelCase | `calculateCreditScore` |
| Constants | UPPER_SNAKE_CASE | `API_V1_PREFIX` |
| DTOs | `Request` / `Response` suffix | `CreditCardApplicationRequest` |
| Repositories | `EntityNameRepository` | `CreditCardRepository` |
| Services | `EntityNameService` | `CreditCardService` |
| Controllers | `EntityNameController` | `CreditCardController` |
| DB Tables & Columns | snake_case | `credit_card_applications.annual_income` |
| Flyway Migrations | `V<number>__description.sql` | `V2__init_credit_card_schema.sql` |
| Frontend Components / Types | PascalCase | `ApplicationForm.tsx`, `CardResponse` |
| Frontend Hooks | `use` + PascalCase | `useCreditScore.ts` |

---

## 12. Environment Variables & Configuration

Copy `backend/.env.example` to `backend/.env`. **Never commit `.env`.**

| Variable | Purpose | Required | Example |
|---|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active profile (`dev` / `prod`) | No | `dev` |
| `SERVER_PORT` | Backend HTTP port | No | `8080` |
| `DB_HOST` | PostgreSQL host (`postgres` in Docker) | Yes | `localhost` |
| `DB_PORT` | PostgreSQL port | No | `5432` |
| `DB_NAME` | Database name | Yes | `app_db` |
| `DB_USERNAME` | PostgreSQL username | Yes | `your_db_username` |
| `DB_PASSWORD` | PostgreSQL password | Yes | `your_strong_db_password` |
| `REDIS_HOST` | Redis host (`redis` in Docker) | No | `localhost` |
| `REDIS_PORT` | Redis port | No | `6379` |
| `REDIS_PASSWORD` | Redis password (blank if none) | No | `` |
| `JWT_SECRET` | Base64 secret (min 256 bits / 32 bytes) | Yes | `openssl rand -base64 48` |
| `JWT_ACCESS_TOKEN_EXPIRATION_MS` | Access token TTL | No | `900000` |
| `JWT_REFRESH_TOKEN_EXPIRATION_MS` | Refresh token TTL | No | `604800000` |
| `JWT_ISSUER` | JWT issuer claim | No | `hcl-hackathon-backend` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend URLs | No | `http://localhost:5173,http://127.0.0.1:5173` |
| `RATE_LIMIT_ENABLED` | Enable Redis rate limiter | No | `true` |
| `SWAGGER_ENABLED` | Toggle Swagger UI in `prod` | No | `false` |

---

## 13. Local Development & Testing Instructions

### Prerequisites
- **Java 21** (verify with `java -version`)
- **Maven 3.9+**
- **Docker Desktop** (for PostgreSQL 16 and Redis 7)
- **Node.js 20+** & **npm** (for `Frontend/`)

### 1. Start Backend via Docker Compose (Recommended)

**PowerShell / Bash:**
```powershell
cd backend
Copy-Item .env.example .env   # On Linux/macOS: cp .env.example .env
# Edit .env with your DB credentials and a Base64 JWT_SECRET
docker compose --env-file .env up --build
```

### 2. Run Backend Locally with Maven

```powershell
cd backend
docker compose --env-file .env up -d postgres redis
# Ensure .env variables are exported into your shell session
mvn spring-boot:run
```

### 3. Build & Test Backend

```powershell
cd backend
mvn test
mvn clean package -DskipTests
```

### 4. Start Frontend

```powershell
cd Frontend
npm install
npm run dev
```

- Frontend dev server: `http://localhost:5173`
- Backend API: `http://localhost:8080`
- Swagger UI (`dev`): `http://localhost:8080/swagger-ui.html`

---

## 14. Docker & Infrastructure

Defined in `backend/docker-compose.yml`:

| Service | Container Name | Image | Port | Persistence |
|---|---|---|---|---|
| `postgres` | `backend-postgres` | `postgres:16-alpine` | `5432` | `postgres_data` volume |
| `redis` | `backend-redis` | `redis:7-alpine` | `6379` | `redis_data` volume |
| `backend` | `backend-api` | Multi-stage `eclipse-temurin:21` | `8080` | Depends on healthy `postgres` & `redis` |

---

## 15. Git Workflow & Collaboration Rules

- **Branch naming:** `feature/auth-...`, `feature/business-...`, `feature/frontend-...`, `feature/database-...`, `fix/...`, `docs/...`
- **Commit format (Conventional Commits):**
  - `feat(business): add credit card application submission API`
  - `feat(database): add V2 credit card schema migration`
  - `feat(frontend): add PIN setup form`
  - `fix(auth): handle expired refresh token response`
  - `docs: update API contract in README`
- **Never commit:** `.env`, secrets, passwords, PINs, tokens, or `target/` / `node_modules/`.
- **PRs required** for any shared file (`pom.xml`, `application*.yml`, `SecurityConfig.java`, `GlobalExceptionHandler.java`, `Readme.md`).

---

## 16. Unresolved Decisions Requiring Team Confirmation

Please confirm these items as a team before starting `V2__init_credit_card_schema.sql` and business service implementation:

1. **Overlapping Credit Rating Rules:** What exact score table maps `(salary range, hasExistingCard / count)` to `{500, 300, 150, 50}`, and which rule wins when conditions overlap (e.g., highest matching score vs. strict AND)?
2. **Existing Score Precedence:** When a customer already has a row in `credit_scores`, should we always reuse it or recalculate if income/cards change?
3. **Identity Document Validation:** Which document types are accepted (e.g., Passport, National ID, PAN, Driver's License) and what format regex applies?
4. **Card Number & Initial PIN Delivery:** Should card numbers be Luhn-generated, stored as SHA-256 hash + masked string (`**** **** **** 1234`), and should the initial PIN be returned once in the API response only?
5. **PIN Policy:** Exact length (4 vs 6 digits), max failed attempts before lockout, and whether users can change their PIN again after the initial setup.
6. **Approval Authority:** Is card approval fully automatic based on credit score, or can an `ROLE_ADMIN` manually override `ADDITIONAL_DOCUMENTS_REQUIRED` / `REJECTED`?
7. **Frontend Stack Migration:** Confirm when Members 3+ will install React, Tailwind CSS, React Router, TanStack Query, and Zustand into `Frontend/` (currently a vanilla Vite + TypeScript starter template).
8. **Optional Infrastructure:** Confirm whether Redis caching/rate limiting and WebSocket notifications are needed for the hackathon demo or should stay disabled/minimal.
9. **Shared-File Changes Proposed (not yet applied):**
   - `AppConstants.java`: add business base path constants (e.g., `/api/v1/customers`, `/api/v1/applications`, `/api/v1/credit-scores`, `/api/v1/cards`, `/api/v1/pin`, `/api/v1/audit-logs`).
   - `GlobalExceptionHandler.java`: optionally add handlers for optimistic locking or business-specific exception types if introduced.
   - `OpenApiConfig.java`: update API title/description from generic `"Backend API"` to `"Credit Card Application API"`.
   - `docker-compose.yml`: Redis can remain as-is or be made an optional Compose profile if the team chooses not to run Redis locally.
