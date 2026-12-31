# BankZenith Backend API Documentation (UI Developer Guide)

This document lists all available backend API endpoints, request/response schemas, validation rules, and authentication flows for the BankZenith frontend/UI team.

---

## 1. Base Configuration

- **Base URL:** `http://localhost:8080`
- **API Prefix:** `/api/v1`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Allowed CORS Origins:** `http://localhost:5173`, `http://127.0.0.1:5173`
- **Content-Type:** `application/json`
- **Authenticated Header:** `Authorization: Bearer <accessToken>`

---

## 2. Standard Response & Error Formats

### Success Wrapper (`ApiResponse<T>`)
All endpoints return responses wrapped in this structure:
```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": { ... },
  "timestamp": "2026-12-31T06:00:00Z"
}
```

### Error Response (`ErrorResponse`)
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/auth/register",
  "timestamp": "2026-12-31T06:00:00Z",
  "validationErrors": {
    "accountNumber": "Account number must be an 11-digit number"
  }
}
```
> `validationErrors` is included on `400` validation failures so the UI can map errors directly to form fields.

---

## 3. Endpoints Overview

| Feature | Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| Signup (Step 1) | `POST` | `/api/v1/auth/register` | No | Validates fields, generates `BZXXXXXX` User ID, sends Email verification OTP |
| Signup Verify (Step 2) | `POST` | `/api/v1/auth/register/verify` | No | Verifies Email OTP, activates account, sends welcome email, returns JWTs |
| Login | `POST` | `/api/v1/auth/login` | No | Validates `BZXXXXXX` User ID & password and returns JWT access & refresh tokens |
| Forgot Password (Step 1) | `POST` | `/api/v1/auth/forgot-password` | No | Validates mobile + email match, sends reset email, returns `resetToken` |
| Reset Password (Step 2) | `POST` | `/api/v1/auth/reset-password` | No | Resets password using `resetToken` and revokes old sessions |
| Refresh Token | `POST` | `/api/v1/auth/refresh` | No | Rotates refresh token and returns a new access + refresh token pair |
| Logout | `POST` | `/api/v1/auth/logout` | No | Revokes the supplied refresh token |
| Current User Profile | `GET` | `/api/v1/auth/me` | **Yes (Bearer)** | Returns the currently authenticated user's profile |
| Health Check | `GET` | `/api/v1/health` | No | Checks API availability (`{"status": "UP"}`) |

---

## 4. Detailed API Reference

### A. Signup (2-Step Registration with Email Verification)

#### 1. `POST /api/v1/auth/register`
Creates a pending user account, generates a unique `BZXXXXXX` User ID, and sends a 6-digit OTP to the user's email (valid for 10 minutes).

**Validation Rules:**
- `firstName`: Required, 2–100 chars, letters/spaces/hyphens/apostrophes only (`^[a-zA-Z\s'-]+$`)
- `lastName`: Required, 1–100 chars, letters/spaces/hyphens/apostrophes only (`^[a-zA-Z\s'-]+$`)
- `accountNumber`: Required, exact 11 digits (`^\d{11}$`)
- `mobileNumber`: Required, 10–15 digits with optional leading `+` (`^[+]?[0-9]{10,15}$`)
- `address`: Required, 5–255 chars
- `email`: Required, valid email, max 100 chars
- `password`: Required, 8–72 chars, must contain at least 1 uppercase, 1 lowercase, 1 digit, and 1 special character

**Request:**
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "accountNumber": "12345678901",
  "mobileNumber": "9876543210",
  "address": "123 MG Road, Bengaluru",
  "email": "aarav@example.com",
  "password": "StrongPass@123"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Verification email sent",
  "data": {
    "userId": "BZ482910",
    "email": "aarav@example.com",
    "otpExpiresInMs": 600000
  },
  "timestamp": "2026-12-31T06:00:00Z"
}
```
> **UI Tip:** Save `data.userId` in component state so the user does not have to re-type it on the email OTP verification screen, and display it clearly after verification so they can use it to log in.

---

#### 2. `POST /api/v1/auth/register/verify`
Verifies the email OTP, activates the account, sends a **Successful Account Creation** email to the user, and issues JWT tokens.

**Request:**
```json
{
  "userId": "BZ482910",
  "emailOtp": "333444"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Account verified and created successfully",
  "data": {
    "accessToken": "<jwt-access-token>",
    "refreshToken": "<opaque-refresh-token>",
    "tokenType": "Bearer",
    "expiresInMs": 900000,
    "user": {
      "id": "uuid",
      "userId": "BZ482910",
      "firstName": "Aarav",
      "lastName": "Sharma",
      "accountNumber": "12345678901",
      "mobileNumber": "9876543210",
      "address": "123 MG Road, Bengaluru",
      "email": "aarav@example.com",
      "role": "ROLE_USER",
      "enabled": true,
      "createdAt": "2026-12-31T06:00:00Z"
    }
  },
  "timestamp": "2026-12-31T06:01:00Z"
}
```

---

### B. Login

#### `POST /api/v1/auth/login`
Validates the `BZXXXXXX` User ID and password and immediately issues the JWT access + refresh tokens.

**Request:**
```json
{
  "userId": "BZ482910",
  "password": "StrongPass@123"
}
```

**Response (`200 OK`):** Same `AuthResponse` structure as `/register/verify` (`accessToken`, `refreshToken`, `tokenType`, `expiresInMs`, `user`).

---

### C. Forgot & Reset Password

#### 1. `POST /api/v1/auth/forgot-password`
Validates that both `mobileNumber` and `email` belong to the same enabled account, sends a **Password Reset** email to the registered email, and returns a 15-minute `resetToken`.

**Request:**
```json
{
  "mobileNumber": "9876543210",
  "email": "aarav@example.com"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Change password email sent to registered email",
  "data": {
    "userId": "BZ482910",
    "resetToken": "<short-lived-reset-jwt>",
    "expiresInMs": 900000
  },
  "timestamp": "2026-12-31T06:10:00Z"
}
```

---

#### 2. `POST /api/v1/auth/reset-password`
Resets the user's password using `resetToken` and revokes all active refresh tokens.

**Request:**
```json
{
  "resetToken": "<short-lived-reset-jwt>",
  "newPassword": "NewStrongPass@123"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": null,
  "timestamp": "2026-12-31T06:11:00Z"
}
```

---

### D. Session & Profile Management

#### 1. `GET /api/v1/auth/me` *(Requires `Authorization: Bearer <accessToken>`)*
Returns the authenticated user's profile (`UserResponse`).

#### 2. `POST /api/v1/auth/refresh`
Exchanges a valid `refreshToken` for a new `accessToken` + `refreshToken` pair (refresh token rotation is enforced; reusing an old token revokes all sessions).
```json
{
  "refreshToken": "<opaque-refresh-token>"
}
```

#### 3. `POST /api/v1/auth/logout`
Revokes the provided `refreshToken`.
```json
{
  "refreshToken": "<opaque-refresh-token>"
}
```

#### 4. `GET /api/v1/health`
Public health check returning `data: { "status": "UP" }`.

---

## 5. UI Integration Notes

- **Token Lifetimes:**
  - `accessToken`: 15 minutes (`900000` ms)
  - `refreshToken`: 7 days (`604800000` ms)
  - Signup Email OTP: 10 minutes (`600000` ms)
  - Password `resetToken`: 15 minutes (`900000` ms)
- **Rate Limiting:** Auth endpoints are rate-limited by Redis (default `20` requests per `60` seconds per IP). Excess requests return `429 Too Many Requests`.
- **Dev Mode Email Inspection:** When no SMTP provider is configured, email contents (including the signup `emailOtp` and welcome/reset emails) are logged in the backend Docker logs (`docker logs -f backend-api`) under `[DEV EMAIL]`.
