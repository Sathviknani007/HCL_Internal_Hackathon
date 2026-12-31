# Spring Boot Backend

Production-oriented Spring Boot backend foundation inside the `backend/` folder, built with **Java 21** and **Maven**.

## Technology Stack

- **Java 21** & **Spring Boot 3.4.3**
- **Spring Security** with stateless **JWT Access Tokens + Rotating Refresh Tokens** (hashed with SHA-256 in DB)
- **Spring Data JPA + Hibernate** (`open-in-view: false`, `ddl-auto: validate`)
- **PostgreSQL 16**
- **Flyway** database migrations (`src/main/resources/db/migration/`)
- **Redis 7** for caching (`@EnableCaching`) and atomic Lua-based rate limiting
- **WebSocket** (STOMP over SockJS) for real-time communication
- **Swagger / OpenAPI 3** (`springdoc-openapi-starter-webmvc-ui`)
- **Docker & Docker Compose**

## Package Structure

```text
src/main/java/com/hackathon/backend/
├── BackendApplication.java
├── config/          # CORS, OpenAPI, Redis, RateLimitProperties, WebSocket
├── controller/      # AuthController, HealthController
├── dto/             # Request/Response records & ApiResponse/ErrorResponse
├── entity/          # BaseEntity, User, Role, RefreshToken
├── exception/       # Custom exceptions & GlobalExceptionHandler
├── repository/      # UserRepository, RefreshTokenRepository
├── security/        # SecurityConfig, JWT service/filter/properties, RateLimitingFilter
├── service/         # AuthService, RefreshTokenService, RateLimiterService
└── util/            # AppConstants, TokenHashUtils
```

## Quick Start

### 1. Configure Environment Variables

```bash
cd backend
cp .env.example .env
```

Update `.env` with your database credentials and a strong Base64 `JWT_SECRET` (minimum 256 bits):

```bash
openssl rand -base64 48
```

### 2. Run with Docker Compose (Recommended)

Starts PostgreSQL, Redis, and the Spring Boot backend together:

```bash
cd backend
docker compose --env-file .env up --build
```

### 3. Run Locally with Maven

Ensure PostgreSQL and Redis are running (or start only those services via `docker compose --env-file .env up -d postgres redis`), export the variables from `.env`, then run:

```bash
cd backend
mvn spring-boot:run
```

To build without running tests:

```bash
mvn clean package -DskipTests
```

To run unit tests:

```bash
mvn test
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/v1/health` | Public | Basic service health check |
| `POST` | `/api/v1/auth/register` | Public | Register a new user and return token pair |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and return token pair |
| `POST` | `/api/v1/auth/refresh` | Public | Rotate refresh token and return new token pair |
| `POST` | `/api/v1/auth/logout` | Public | Revoke a refresh token |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Get current authenticated user profile |
| `GET` | `/actuator/health` | Public | Spring Boot Actuator health endpoint |

## Swagger UI & WebSocket

- **Swagger UI:** `http://localhost:8080/swagger-ui.html` (enabled in `dev` profile)
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **WebSocket STOMP Endpoint:** `ws://localhost:8080/ws` (broker prefixes: `/topic`, `/queue`; app prefix: `/app`)

## Notes

- Flyway runs automatically on startup and executes `V1__init_auth_schema.sql`.
- Refresh tokens are stored **hashed (SHA-256)** and rotated on every `/refresh` call. Reusing a revoked refresh token invalidates all active tokens for that user.
- Rate limiting uses Redis with a fail-open fallback so transient Redis issues do not take down the API.
- The existing React frontend is kept completely separate and untouched. Configure `CORS_ALLOWED_ORIGINS` if it runs on a different origin.
