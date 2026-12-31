# BankZenith — Credit Card Application API Reference

HCL Internal Hackathon | Backend v1 | 31 December 2026

**Contract status:** This handoff documents the 20 REST operations observed in the working Phase 3 Swagger UI and the tested business workflow. It is based on the supplied project reports and API responses, not a fresh export from the merged source. The post-rebase commit `feb3ed3` introduced changes to authentication and Flyway; migration and WebSocket compatibility fixes were proposed but their completion has not yet been reported. The older authentication examples below are explicitly marked as legacy. Check the merged Swagger contract before integrating those endpoints. No new OTP endpoint names or request schemas are assumed.

## 1. Connection & conventions

| Item | Local development value |
|---|---|
| REST base URL | `http://localhost:8080/api/v1` |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| OpenAPI JSON | http://localhost:8080/v3/api-docs |
| Actuator health | http://localhost:8080/actuator/health |
| Frontend origin | `http://localhost:5173` |
| WebSocket SockJS endpoint | `http://localhost:8080/ws` |
| STOMP subscription | `/user/queue/notifications` |
| Currency | USD |

JSON requests: `Content-Type: application/json`. Protected requests: `Authorization: Bearer <accessToken>`. Do not send a refresh token as a Bearer token. The previously tested access token lifetime was 900000 milliseconds (15 minutes); use the current login response to determine expiration. IDs such as application ID and card ID are UUIDs. The new authentication `userId` is a distinct 8-character identifier, not the internal user UUID. Business APIs derive ownership from the authenticated principal rather than a client-supplied user ID.

Typical success envelope:

```json
{"success":true,"message":"Success","data":{},"timestamp":"2026-12-31T07:00:00Z"}
```

Typical validation error (observed):

```json
{"status":400,"error":"Bad Request","message":"Validation failed","path":"/api/v1/auth/login","timestamp":"2026-12-31T07:00:00Z","validationErrors":{"password":"Password is required"}}
```

| HTTP status | Meaning |
|---|---|
| 200 | Successful retrieval, update or verification |
| 201 | New resource created |
| 400 | Invalid input or invalid business operation |
| 401 | Authentication or credential verification failed |
| 403 | Forbidden access, where applicable |
| 404 | Missing resource or another user's resource |
| 409 | Duplicate customer or identity document / conflict |
| 423 | PIN verification temporarily locked |
| 429 | Rate limit exceeded (check current configuration) |
| 500 | Unexpected server error; inspect server logs |

All example IDs and credentials below are invented, non-production placeholders. Examples of response `data` are abbreviated unless otherwise stated; the current OpenAPI schemas are authoritative for exact field names and types.

## 2. REST endpoint inventory

Paths below are relative to `/api/v1`. JWT = Bearer access token required. Auth routes and access rules marked legacy must be reconfirmed after the Auth-Branch merge.

| # | Method | Path | Auth | Purpose |
|---:|---|---|---|---|
| 1 | GET | `/health` | No | API availability |
| 2 | POST | `/auth/register` | No (legacy) | Register account |
| 3 | POST | `/auth/login` | No (legacy) | Authenticate |
| 4 | POST | `/auth/refresh` | Refresh token (legacy) | Rotate tokens |
| 5 | POST | `/auth/logout` | Refresh token (legacy) | Revoke refresh token |
| 6 | GET | `/auth/me` | JWT | Current user |
| 7 | POST | `/customers` | JWT | Create customer profile |
| 8 | GET | `/customers/me` | JWT | Get own customer profile |
| 9 | PUT | `/customers/me` | JWT | Update own profile |
| 10 | POST | `/applications` | JWT | Submit and process application |
| 11 | GET | `/applications` | JWT | List own applications |
| 12 | GET | `/applications/{id}` | JWT | Application details |
| 13 | GET | `/applications/{id}/status` | JWT | Status and history |
| 14 | GET | `/applications/{id}/decision` | JWT | Approval decision |
| 15 | GET | `/credit-scores/me` | JWT | Current credit score |
| 16 | GET | `/card-products` | JWT | Active product catalog |
| 17 | GET | `/cards` | JWT | Own cards |
| 18 | GET | `/cards/{id}` | JWT | Masked card details |
| 19 | POST | `/pin/verify` | JWT | Verify first-time credentials |
| 20 | POST | `/pin/setup` | JWT | Change PIN and activate card |

## 3. Health and authentication

### GET /health
No request body or authentication. Expected 200 with service status `UP`.

### POST /auth/register — legacy contract, verify after merge
Previously tested request and expected 201:

```json
{"username":"demo-user","email":"demo-user@example.com","password":"ExampleTestPassword!123"}
```

### POST /auth/login — legacy contract, verify after merge
Previously tested request and expected 200:

```json
{"email":"demo-user@example.com","password":"ExampleTestPassword!123"}
```

Previously observed response structure (abbreviated):

```json
{"success":true,"message":"Login successful","data":{"accessToken":"<access-token>","refreshToken":"<refresh-token>","tokenType":"Bearer","expiresInMs":900000,"user":{"id":"<internal-user-uuid>","username":"demo-user","email":"demo-user@example.com","role":"ROLE_USER","enabled":true}}}
```

### POST /auth/refresh — legacy contract
Request: `{"refreshToken":"<refresh-token>"}`. Expected token pair on success; replace both existing tokens with the returned pair. Do not repeatedly reuse a rotated token.

### POST /auth/logout — legacy contract
Request: `{"refreshToken":"<refresh-token>"}`. Revokes supplied refresh token. Clear frontend session credentials on logout. Confirm actual response status in merged Swagger.

### GET /auth/me
No body. Bearer JWT. Returns current user profile (previously 200). Do not display secret fields.

### Post-rebase authentication changes (reported)
- JWT `sub` and `UserPrincipal.getUsername()` now use the new `userId` rather than email.
- `User` has added `userId`, `firstName`, `lastName`, `accountNumber`, `mobileNumber`, `address`, `mobileVerified`, `emailVerified` fields.
- Verification and OTP database tables were introduced. The actual new registration fields, OTP endpoints and login identifier have not been supplied. Do not infer REST routes or DTOs from database column names.
- Confirm these auth contracts with the authentication teammate and the rebuilt `/v3/api-docs` before connecting the frontend. Keep internal UUID relationships separate from the new string user identifier.

## 4. Customer profile

### POST /customers
Creates the authenticated user's customer profile. Expected 201. Duplicate identity documents or customer profiles may return 409.

```json
{
  "firstName": "Demo",
  "lastName": "Customer",
  "email": "demo-user@example.com",
  "phoneNumber": "+1-555-0108",
  "employmentDetails": {
    "employmentStatus": "EMPLOYED",
    "annualSalary": 250000,
    "salaryCurrency": "USD"
  },
  "existingCreditCardCount": 0,
  "identityDocument": {
    "documentType": "PASSPORT",
    "documentNumber": "DEMO12345"
  }
}
```

Use a unique synthetic document for each test customer. The salary and card count cannot be negative. Additional employment fields may be optional according to Swagger. Response: `CustomerResponse` inside the standard envelope; identity number is masked.

### GET /customers/me
No body. Expected 200; returns own `CustomerResponse`. Read current profile before showing or editing it.

### PUT /customers/me
Expected 200. Send the complete customer profile in the same nested structure as the create request, with changed values (check `UpdateCustomerRequest` for exact fields). Do not accidentally send a masked identity document in place of the original input. Historical application snapshots must not change when a profile is edited.

## 5. Credit card applications

### POST /applications
Expected 201 on initial submission. Automatically validates customer information, retrieves or calculates credit score, determines approval and issues simulated credentials if eligible.

```json
{"idempotencyKey":"demo-application-001"}
```

Use a new key for a new application and retain the same key when retrying the same submission. A retry must not issue a second card or return the temporary PIN again.

Abbreviated approved response, using the observed response field names:

```json
{
  "success": true,
  "message": "Application submitted and credit assessment completed",
  "data": {
    "id": "00000000-0000-4000-8000-000000000001",
    "applicationReference": "CCA-2026-DEMO0001",
    "customerId": "00000000-0000-4000-8000-000000000002",
    "status": "APPROVED",
    "annualSalarySnapshot": 250000.00,
    "salaryCurrencySnapshot": "USD",
    "existingCreditCardCountSnapshot": 0,
    "identityDocumentTypeSnapshot": "PASSPORT",
    "maskedIdentityDocumentIdSnapshot": "*****2345",
    "evaluatedCreditScore": 500,
    "creditScoreSource": "CALCULATED",
    "creditScoreReason": "ANNUAL_SALARY_ABOVE_200000",
    "statusHistory": [
      {"previousStatus":null,"newStatus":"SUBMITTED"},
      {"previousStatus":"SUBMITTED","newStatus":"UNDER_REVIEW"},
      {"previousStatus":"UNDER_REVIEW","newStatus":"CREDIT_SCORE_CALCULATED"},
      {"previousStatus":"CREDIT_SCORE_CALCULATED","newStatus":"APPROVED"}
    ],
    "approvalDecision": {
      "evaluatedScore": 500,
      "decision": "APPROVED",
      "cardType": "PLATINUM",
      "creditLimit": 40000.00,
      "currency": "USD"
    },
    "issuedCard": {
      "id": "00000000-0000-4000-8000-000000000003",
      "cardType": "PLATINUM",
      "maskedCardNumber": "**** **** **** 0000",
      "simulatedCardNumber": "<one-time-simulated-card-number>",
      "temporaryPin": "<four-digit-temporary-pin>",
      "creditLimit": 40000.00,
      "currency": "USD",
      "status": "PENDING_ACTIVATION"
    }
  }
}
```

**Frontend handling:** display initial simulated card credentials to the authenticated owner only, immediately after first issuance. Do not persist PINs or complete card numbers in localStorage, analytics or logs. Subsequent GET requests and idempotent retries return masked details and omit the temporary PIN. Score 50 returns a documents-required decision and no issued card. Do not implement post-document-request processing.

### GET /applications
No body. Expected 200. Returns paginated `ApplicationSummaryResponse` records owned by the authenticated customer. Example: `/applications?page=0&size=10`. Confirm supported pagination and sorting fields in `Pageable` schema.

### GET /applications/{id}
No body. Expected 200. Returns `ApplicationResponse` with application details/snapshots and status history. Use `data.id` from application submission, not card or customer ID. Sensitive credentials are omitted/masked on retrieval.

### GET /applications/{id}/status
No body. Expected 200. Returns `ApplicationStatusResponse` with current status and transition history. Each history entry in the observed application response contains `id`, `previousStatus`, `newStatus`, `reason`, `changedAt`.

### GET /applications/{id}/decision
No body. Expected 200. Returns `ApprovalDecisionResponse`. Example data:

```json
{"applicationId":"00000000-0000-4000-8000-000000000001","evaluatedScore":500,"decision":"APPROVED","cardType":"PLATINUM","creditLimit":40000.00,"currency":"USD","message":"Application approved for Platinum Card with a credit limit of 40000.00 USD"}
```

## 6. Credit score and product catalog

### GET /credit-scores/me
No body. Expected 200 when a score exists. Returns current `CreditScoreResponse` (score, assessment source/reason, timestamp; verify exact properties in Swagger). Score is read-only and cannot be set by the frontend.

Implemented scoring precedence (provisional interpretation of the hackathon statement):

1. Reuse existing valid score if available (`EXISTING_RETRIEVED`).
2. Existing credit card count >= 2: score 300.
3. Annual salary > 200000 USD: score 500.
4. Annual salary 50000–200000 USD inclusive: score 150.
5. Annual salary below 50000 USD: score 50.

| Score | Decision | Product | Limit (USD) |
|---:|---|---|---:|
| 500 | APPROVED | PLATINUM | 40000 |
| 300 | APPROVED | GOLD | 20000 |
| 150 | APPROVED | VISA | 10000 |
| 50 | DOCUMENTS_REQUIRED | None | N/A |

Rejection criteria were not specified; do not invent an approval mapping for unsupported scores.

### GET /card-products
No body. Expected 200. Returns list of three active `CardProductResponse` products: PLATINUM, GOLD, VISA. Use actual returned product fields to render catalog; no client-side limit overrides.

## 7. Cards

### GET /cards
No body. Expected 200. Returns a list of the authenticated customer's `CardResponse` records (masked card number and status).

### GET /cards/{id}
No body. Expected 200. Use `issuedCard.id`, not application ID. Observed response shape with synthetic values:

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "00000000-0000-4000-8000-000000000003",
    "applicationId": "00000000-0000-4000-8000-000000000001",
    "cardType": "PLATINUM",
    "maskedCardNumber": "**** **** **** 0000",
    "lastFour": "0000",
    "creditLimit": 40000.00,
    "currency": "USD",
    "status": "PENDING_ACTIVATION",
    "issuedAt": "2026-12-31T07:00:00Z",
    "activatedAt": null,
    "pinLocked": false
  }
}
```

Card status changes from `PENDING_ACTIVATION` to `ACTIVE` after successful PIN setup. Another user's card returns 404. Do not render a PIN field in the normal card detail UI.

## 8. First-time PIN management

### POST /pin/verify
Expected 200 for valid credentials. Supply the complete simulated card number and temporary PIN from original issuance and the identity document used in the application snapshot.

```json
{
  "cardNumber": "<simulated-card-number>",
  "temporaryPin": "<temporary-pin>",
  "identityDocumentType": "PASSPORT",
  "identityDocumentNumber": "DEMO12345"
}
```

Returns `VerifyPinResponse`; use the actual schema for verification fields. Invalid credentials may return 401. Three failed credential attempts trigger a 15-minute lockout (423). Do not repeatedly retry failed PINs.

### POST /pin/setup
Expected 200; verifies credentials again, sets the new PIN, invalidates temporary PIN and activates card.

```json
{
  "cardNumber": "<simulated-card-number>",
  "temporaryPin": "<temporary-pin>",
  "identityDocumentType": "PASSPORT",
  "identityDocumentNumber": "DEMO12345",
  "newPin": "<new-four-digit-pin>",
  "confirmPin": "<same-new-four-digit-pin>"
}
```

PINs are strings, exactly four numeric digits; preserve leading zeroes. New and confirmation PIN must match and differ from temporary PIN. After success, GET `/cards/{id}` should return `ACTIVE` and non-null `activatedAt`. Temporary PIN reuse after activation is rejected. A card PIN is not an account password or JWT credential.

## 9. WebSocket notifications

Reported working before the rebase: JWT-authenticated STOMP over SockJS, with user-specific notifications. Live receipt of all five events was verified on the previous implementation. Reverify routing after the new `userId` principal integration fix.

| Setting | Value |
|---|---|
| SockJS URL | `http://localhost:8080/ws` |
| Raw WebSocket test URL | `ws://localhost:8080/ws/websocket` |
| STOMP CONNECT header | `Authorization: Bearer <accessToken>` |
| Subscribe destination | `/user/queue/notifications` |

Example frontend integration (if the frontend uses `@stomp/stompjs` and `sockjs-client`):

```ts
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function connectNotifications(
  getAccessToken: () => string,
  onNotification: (event: unknown) => void,
) {
  const client = new Client({
    webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
    reconnectDelay: 5000,
    beforeConnect: () => {
      client.connectHeaders = {
        Authorization: `Bearer ${getAccessToken()}`,
      };
    },
    onConnect: () => {
      client.subscribe('/user/queue/notifications', (message) => {
        onNotification(JSON.parse(message.body));
      });
    },
  });
  client.activate();
  return () => { void client.deactivate(); };
}
```

This is an integration example, not a verified copy of the teammate's UI code. Disconnect on logout/unmount. Handle token expiry and reconnect failures using the current auth flow. Do not subscribe using another user's identifier.

| Reported event | UI action |
|---|---|
| APPLICATION_SUBMITTED | Refresh application list/status |
| CREDIT_RATING_COMPLETED | Refresh application and score |
| APPLICATION_APPROVED | Refresh approval decision |
| CARD_ISSUED | Refresh masked card list |
| CARD_ACTIVATED | Refresh card details |

Events are sent after transaction commit in the tested implementation. Delivery order is not guaranteed. Treat events as refresh hints, not authoritative state; fetch REST resources using TanStack Query invalidation. The exact notification JSON fields should be checked against `UserNotification.java` in the merged source. Never include full card numbers, PINs, identity document numbers or tokens in notification payloads. This is in-process Spring event delivery, not durable Kafka messaging.

## 10. Quick full-flow Postman test

Use the updated auth flow once the merge fixes are verified. Set the base URL to `http://localhost:8080` and apply Bearer auth for protected requests. Create unique synthetic users and documents for each new run.

| Step | Request | Expected |
|---:|---|---|
| 1 | GET `/api/v1/health` | 200, UP |
| 2 | Register and complete account verification if required | Successful registration |
| 3 | Login | Access token received |
| 4 | POST `/api/v1/customers` | 201 |
| 5 | POST `/api/v1/applications` | 201, score 500, approval, card and temporary PIN |
| 6 | GET `/api/v1/applications/{id}/decision` | APPROVED, PLATINUM, 40000 |
| 7 | GET `/api/v1/cards/{id}` | PENDING_ACTIVATION, masked card |
| 8 | POST `/api/v1/pin/verify` | 200 |
| 9 | POST `/api/v1/pin/setup` | 200 |
| 10 | GET `/api/v1/cards/{id}` | ACTIVE |
| 11 | Repeat application submission with same key | Same application/card, no temporary PIN |

Use the existing project collection at `backend/docs/postman/Phase2_CreditCard_FullFlow.postman_collection.json` as a starting point, not as a guarantee of the updated authentication contract. Frontend guide in repository: `backend/docs/FRONTEND_INTEGRATION.md`.

## 11. Export the authoritative merged OpenAPI specification

After the post-rebase migration/auth integration fixes pass and the rebuilt backend is running, execute these commands in PowerShell from the repository root:

```powershell
Invoke-WebRequest -Uri 'http://localhost:8080/v3/api-docs' -OutFile 'backend/docs/openapi.json'
$spec = Get-Content 'backend/docs/openapi.json' -Raw | ConvertFrom-Json
$spec.paths.PSObject.Properties.Name
```

Share `backend/docs/openapi.json` with the frontend teammate or import it into Postman. This export will include the actual current endpoints, DTO schemas and security definitions, including any new OTP routes. Do not export from the older running Docker image and label it as the merged release. The previous reports showed 51/51 tests before rebase and 56/57 passing after rebase, with fixes pending. Confirm the latest runtime and test report before marking the merged backend ready.

## 12. Scope and source notes

The reference is based on the Swagger endpoint inventory and Phase 1–3 implementation/test reports, observed application and card responses, and the supplied post-rebase conflict report. It does not claim source inspection or validation of the unreported merge fixes. Physical card delivery, real credit bureau integration, actual payment transactions, post-document-request processing, and real bank PIN infrastructure are outside the hackathon scope.
