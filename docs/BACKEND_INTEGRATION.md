# Bank Zenith — Backend Integration Guide

This document defines the API contract, validation rules, error formats, redirect behavior, and Axios service conventions for integrating the **Bank Zenith** React frontend with the **Spring Boot** backend.

> **Status:** Updated — the frontend now connects live to the implemented **`/api/v1/auth/*`** Spring Boot Auth REST API via [Frontend/src/api/auth.ts](file:///c:/Users/prana/hcl_internal/HCL_Internal_Hackathon/Frontend/src/api/auth.ts) (`VITE_API_URL=http://localhost:8080` in `Frontend/.env`). Credit card application, score, card generation, and PIN endpoints remain planned. The contract below is preserved for team reference.

---

## A. Architecture Overview

| Layer | Technology |
|---|---|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Axios (planned) |
| **Backend** | Java 21, Spring Boot, Spring Data JPA, Spring Security, Jakarta Bean Validation |
| **Database** | PostgreSQL |
| **API Base URL** | `http://localhost:8080/api` |

### Request / Response Flow

```text
React UI (http://localhost:5173)
  └── src/services/*.ts (Axios client)
        └── HTTPS / HTTP JSON → Spring Boot REST API (http://localhost:8080/api)
              ├── Jakarta Bean Validation (@Valid)
              ├── Controller → Service → Repository (Spring Data JPA)
              └── PostgreSQL
```

### Alignment Note with Existing `backend/` Foundation

The repository currently contains a starter Spring Boot foundation in `backend/` with:

- Endpoints under `/api/v1/auth` (`/register`, `/login`, `/refresh`, `/logout`, `/me`).
- A `users` table (`id UUID`, `username`, `email`, `password_hash`, `role`, `enabled`).
- Refresh token rotation and SHA-256 hashed refresh token storage.

When implementing the Bank Zenith contract below, the backend team should decide whether to:

1. Extend/adapt the existing `AuthController` and Flyway migrations to add `BZXXXXXX` `user_id`, `first_name`, `last_name`, `account_number`, `mobile_number`, `address`, and password-reset endpoints under `/api/auth`, **or**
2. Expose the new Bank Zenith endpoints under `/api/v1/auth` and update `baseURL` in `src/services/api.ts` accordingly.

CORS in Spring Boot must allow the frontend dev origin (`http://localhost:5173` and `http://127.0.0.1:5173`).

---

## B. Authentication API Integration

### 1. Signup

`POST /api/auth/signup`

**Request Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "accountNumber": "12345678",
  "mobileNumber": "9876543210",
  "address": "Hyderabad, Telangana",
  "password": "Secure@123"
}
```

**Expected Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "userId": "BZ482916"
  }
}
```

**Backend Rules:**

- Generate `userId` server-side in the format **`BZXXXXXX`** (`BZ` + 6 numeric digits, e.g., `BZ482916`).
- **Never** trust or accept a `userId` supplied by the frontend.
- Guarantee uniqueness with a database `UNIQUE` constraint and collision retry logic.
- Hash passwords with **BCrypt** (or stronger adaptive hash). Never store or return plaintext passwords.

---

### 2. Login

`POST /api/auth/login`

**Request Body:**

```json
{
  "userId": "BZ482916",
  "password": "Secure@123"
}
```

**Expected Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt-or-opaque-token>",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "userId": "BZ482916",
    "customerName": "John Doe",
    "redirectTo": "/dashboard"
  }
}
```

**Security Requirements:**

- Return a generic failure message (`"Invalid User ID or password"`) on failed attempts to prevent account enumeration.
- Never return password hashes, salts, or internal stack traces.
- Use short-lived access tokens (plus HttpOnly, Secure, SameSite refresh cookies or rotated refresh tokens).

---

### 3. Forgot Password – Verify Identity

`POST /api/auth/forgot-password/verify`

**Request Body:**

```json
{
  "userId": "BZ482916",
  "mobileNumber": "9876543210",
  "email": "john@example.com"
}
```

**Expected Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Verification initiated",
  "data": {
    "verificationRequired": true,
    "resetToken": "<short-lived-single-use-token>"
  }
}
```

> **Security Note:** For production or real-world deployment, identity verification **must** use an out-of-band challenge (such as a time-limited OTP sent via email/SMS) rather than relying solely on matching static personal information (`userId`, `mobileNumber`, `email`). Avoid disclosing whether a specific account exists when returning error responses.

---

### 4. Reset Password

`POST /api/auth/reset-password`

**Request Body:**

```json
{
  "userId": "BZ482916",
  "resetToken": "example-reset-token",
  "newPassword": "NewSecure@123"
}
```

**Expected Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": null
}
```

**Backend Rules:**

- The `resetToken` must be cryptographically random, **stored hashed**, **short-lived** (e.g., 10–15 minutes), and **single-use** (invalidated immediately after consumption).
- Validate `newPassword` against the same password Bean Validation rules as Signup.
- Hash the new password using BCrypt and revoke any previously issued active refresh tokens/sessions for that user.

---

## C. Frontend Redirect Behaviour

| User Action | Expected Destination |
|---|---|
| Click **Login** | `/login` |
| Click **Signup** / **Get Started** / **Apply for a Credit Card** | `/signup` |
| Successful signup | Signup success screen displaying server-generated `userId` (`BZXXXXXX`) |
| Click **Go to Login** | `/login` |
| Successful login | `/dashboard` |
| Click **Forgot Password** | `/forgot-password` |
| Successful identity verification | Reset password screen |
| Successful password reset | `/login` |

> **Important:** For successful login, the **backend response and verified session/token** must determine whether the user is authenticated before protected routes (such as `/dashboard`) become accessible. A frontend-only redirect must never be treated as proof of authentication.

---

## D. Jakarta Bean Validation Requirements

Apply `@Valid` on every controller `@RequestBody` DTO.

| Field | Constraints | Notes |
|---|---|---|
| `firstName` | `@NotBlank`, `@Size(min = 2, max = 50)` | Trim leading/trailing whitespace before validating |
| `lastName` | `@NotBlank`, `@Size(min = 1, max = 50)` | Trim leading/trailing whitespace |
| `email` | `@NotBlank`, `@Email` | Normalize to lowercase before uniqueness check & storage |
| `accountNumber` | `@NotBlank`, `@Pattern(regexp = "^[0-9]{8}$")` | Accept any valid 8-digit number (demo app; do not query real bank records) |
| `mobileNumber` | `@NotBlank`, `@Pattern(regexp = "^[6-9][0-9]{9}$")` | 10-digit Indian mobile format starting with 6–9 |
| `address` | `@NotBlank`, `@Size(min = 10, max = 250)` | Required residential address |
| `password` / `newPassword` | `@NotBlank`, `@Size(min = 8, max = 64)` + complexity rule | Must contain at least **1 uppercase**, **1 lowercase**, **1 digit**, and **1 special character** |

Example password regex:

```java
@Pattern(
    regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,64}$",
    message = "Password must contain uppercase, lowercase, digit, and special character"
)
```

### Additional Backend Integrity Rules

- **Duplicate Email Handling:** `UNIQUE` DB constraint; return `409 Conflict` with structured error payload.
- **Duplicate Mobile Handling:** `UNIQUE` DB constraint; return `409 Conflict`.
- **User ID Uniqueness:** `UNIQUE` DB constraint on `BZXXXXXX`; retry generation on collision.
- **Password Hashing:** Use `BCryptPasswordEncoder` (never store or log plaintext passwords).
- **Global Exception Handling:** Centralize via `@RestControllerAdvice` (`GlobalExceptionHandler`) so validation errors, conflicts, auth failures, and unexpected server errors return a consistent JSON schema without stack traces.

---

## E. Axios Integration Conventions

Recommended future frontend service structure:

```text
Frontend/src/
└── services/
    ├── api.ts                 # Shared Axios instance & interceptors
    ├── authService.ts         # Signup, login, forgot/reset password, logout
    └── applicationService.ts  # Credit card application, score, status & PIN setup
```

### `src/services/api.ts`

```typescript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Attach access token when available (avoid logging tokens or passwords)
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("bz_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### `src/services/authService.ts` Responsibilities

- `signup(payload)` → `POST /auth/signup`
- `login(payload)` → `POST /auth/login`
- `verifyForgotPassword(payload)` → `POST /auth/forgot-password/verify`
- `resetPassword(payload)` → `POST /auth/reset-password`

### Security Conventions

- **Never** log passwords, reset tokens, or full card numbers in browser consoles or server logs.
- Prefer short-lived access tokens kept in memory (or `HttpOnly; SameSite=Strict` cookies for refresh tokens) over persistent `localStorage` for production hardening.
- Guard protected routes (e.g., `/dashboard`) with a `ProtectedRoute` wrapper that verifies session state with the backend (e.g., `/auth/me`).

---

## F. Integration Responsibilities

### Already Implemented (Frontend UI)
- Redesigned Bank Zenith brand identity (`Manrope` typography, Zenith Horizon SVG mark, favicon).
- Compact landing page (`Home`, `Credit Cards`, `How It Works`, `Benefits`, `FAQs`, `Footer`) with first-view card tier summary and bundled editorial banking photography.
- Interactive credit card modal (`Platinum`, `Gold`, `Visa`).
- Interactive 4-step workflow stepper covering application fields, score rules (`500`, `300`, `150`, `50`), application statuses (`Approved`, `Rejected`, `Additional Documents Required`), and first-time PIN setup controls.
- Frontend-only **Login** (`/login`), **Signup** (`/signup` with live Bean Validation rules & preview `BZXXXXXX` User ID screen), and **Forgot Password** (`/forgot-password` 2-step flow) pages sharing a consistent split-screen `AuthLayout`.
- Lightweight scroll-reveal animations (`useScrollReveal` hook, respecting `prefers-reduced-motion`).
- Shared toast notification utility (`ToastContext`).

### Future Backend Implementation Checklist
- [ ] Extend/create PostgreSQL Flyway migration for Bank Zenith user profile fields (`user_id` `BZXXXXXX`, `first_name`, `last_name`, `account_number`, `mobile_number`, `address`).
- [ ] Implement server-side unique `BZXXXXXX` User ID generator.
- [ ] Implement `POST /api/auth/signup` with Jakarta Bean Validation and BCrypt hashing.
- [ ] Implement `POST /api/auth/login` returning signed token, `userId`, `customerName`, and `redirectTo`.
- [ ] Implement `POST /api/auth/forgot-password/verify` (with OTP or secure verification for real deployments).
- [ ] Implement `POST /api/auth/reset-password` with hashed, short-lived, single-use reset tokens.
- [ ] Enforce unique constraints on `user_id`, `email`, and `mobile_number`.
- [ ] Return structured validation and conflict responses via `@RestControllerAdvice`.
- [ ] Configure CORS for `http://localhost:5173`.
- [ ] Document endpoints in Swagger/OpenAPI.

### Future Frontend–Backend Integration Tasks
- [ ] Install `axios` and create `src/services/api.ts`, `authService.ts`, and `applicationService.ts`.
- [x] Build frontend-only Signup, Login, Forgot Password, and Reset Password UI forms matching Bank Zenith styling.
- [ ] Connect Signup, Login, Forgot Password, and Reset Password forms to live Spring Boot endpoints.
- [ ] Implement auth context / token handling and `ProtectedRoute` for `/dashboard`.
- [ ] Wire credit card application submission, status tracking, and first-time PIN activation endpoints.

---

## G. Standard Error Handling

Use a consistent error envelope across all endpoints:

```json
{
  "success": false,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "timestamp": "2026-12-31T06:00:00Z",
  "fieldErrors": {
    "email": "Must be a valid email address",
    "mobileNumber": "Must be a valid 10-digit mobile number starting with 6-9"
  }
}
```

### Expected Error Cases

| Scenario | HTTP Status | `errorCode` | Example Message |
|---|---|---|---|
| Invalid/missing request fields | `400 Bad Request` | `VALIDATION_ERROR` | `"Please fix the highlighted fields"` |
| Duplicate email or mobile | `409 Conflict` | `DUPLICATE_ACCOUNT` | `"An account with this email or mobile number already exists"` |
| Invalid login credentials | `401 Unauthorized` | `INVALID_CREDENTIALS` | `"Invalid User ID or password"` |
| Account not found (internal/safe response) | `404 Not Found` | `ACCOUNT_NOT_FOUND` | `"Account not found"` *(use generic message on auth/reset endpoints)* |
| Invalid reset identity verification | `400 Bad Request` | `VERIFICATION_FAILED` | `"Unable to verify the provided details"` |
| Expired or reused reset token | `400 Bad Request` / `410 Gone` | `RESET_TOKEN_INVALID` | `"Reset token is invalid or has expired"` |
| Unexpected server error | `500 Internal Server Error` | `INTERNAL_ERROR` | `"Something went wrong. Please try again later"` |
