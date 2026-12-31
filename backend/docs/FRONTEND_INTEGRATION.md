# Frontend Integration Guide

- **API Base URL:** `http://localhost:8080`
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Allowed CORS Origins:** `http://localhost:5173`, `http://127.0.0.1:5173` (configurable via `CORS_ALLOWED_ORIGINS`)
- **Auth Header:** `Authorization: Bearer <accessToken>` on all protected routes.
- **Success Envelope (`ApiResponse<T>`):** `{ "success": true, "message": "...", "data": ..., "timestamp": "..." }`
- **Error Envelope (`ErrorResponse`):** `{ "status": 400, "error": "Bad Request", "message": "...", "path": "...", "timestamp": "...", "validationErrors": { "field": "msg" } }`

## Endpoints

| Flow | Method | Path | Auth |
|---|---|---|---|
| Register | `POST` | `/api/v1/auth/register` | Public |
| Login | `POST` | `/api/v1/auth/login` | Public |
| Refresh Token | `POST` | `/api/v1/auth/refresh` | Public |
| Logout | `POST` | `/api/v1/auth/logout` | Public |
| Current User | `GET` | `/api/v1/auth/me` | Bearer |
| Create Customer | `POST` | `/api/v1/customers` | Bearer |
| Get / Update Profile | `GET` / `PUT` | `/api/v1/customers/me` | Bearer |
| Submit Application | `POST` | `/api/v1/applications` | Bearer |
| List Applications | `GET` | `/api/v1/applications?page=0&size=20` | Bearer |
| Application Details | `GET` | `/api/v1/applications/{id}` | Bearer |
| Application Status | `GET` | `/api/v1/applications/{id}/status` | Bearer |
| Approval Decision | `GET` | `/api/v1/applications/{id}/decision` | Bearer |
| Credit Score | `GET` | `/api/v1/credit-scores/me` | Bearer |
| Card Products | `GET` | `/api/v1/card-products` | Bearer |
| List / Get Cards (masked) | `GET` | `/api/v1/cards`, `/api/v1/cards/{id}` | Bearer |
| Verify Temp PIN | `POST` | `/api/v1/pin/verify` | Bearer |
| Setup PIN & Activate | `POST` | `/api/v1/pin/setup` | Bearer |

> **One-time Card Credentials:** `POST /api/v1/applications` returns `data.issuedCard.simulatedCardNumber` and `data.issuedCard.temporaryPin` **once** for approved applications. Subsequent `GET`s always return masked card numbers (`**** **** **** 1234`) and omit `temporaryPin`.

## Key Request Examples

```json
// POST /api/v1/auth/login
{ "email": "jane.doe@example.com", "password": "StrongPassword123!" }

// POST /api/v1/customers
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane.doe@example.com",
  "phoneNumber": "+1-555-0101",
  "employmentDetails": { "employmentStatus": "EMPLOYED", "annualSalary": 250000, "salaryCurrency": "USD" },
  "existingCreditCardCount": 0,
  "identityDocument": { "documentType": "PASSPORT", "documentNumber": "X12345678" }
}

// POST /api/v1/applications
{ "idempotencyKey": "unique-client-key-001" }

// POST /api/v1/pin/setup
{
  "cardNumber": "999900...",
  "temporaryPin": "0421",
  "identityDocumentType": "PASSPORT",
  "identityDocumentNumber": "X12345678",
  "newPin": "4826",
  "confirmPin": "4826"
}
```

## WebSocket Notifications (STOMP over SockJS)

- **Endpoint:** `http://localhost:8080/ws` (SockJS)
- **CONNECT Header:** `Authorization: Bearer <accessToken>` (required; unauthenticated connects are rejected)
- **Subscribe:** `/user/queue/notifications` (subscribing to `/user/{other}/...` is forbidden)
- **Payload (`UserNotification` — never contains full card numbers, PINs, doc numbers, or tokens):**

```json
{
  "type": "APPLICATION_SUBMITTED | CREDIT_RATING_COMPLETED | APPLICATION_APPROVED | ADDITIONAL_DOCUMENTS_REQUIRED | CARD_ISSUED | CARD_ACTIVATED",
  "title": "Card Activated",
  "message": "Your card (**** **** **** 1234) is now ACTIVE.",
  "applicationId": "uuid",
  "cardId": "uuid-or-null",
  "status": "ACTIVE",
  "timestamp": "2026-12-31T06:00:00Z"
}
```

## Local Startup & Shutdown

```powershell
cd backend
docker compose --env-file .env up -d --build   # Backend 8080, Postgres 5434, Redis 6379
docker compose --env-file .env down             # Stop (volumes preserved)
```
