# KYB Onboard API

This document describes the HTTP API currently registered by the backend. It follows the route handlers, validation schemas, DTOs, and response helpers in `backend/src`; it is not an API contract for routes that are not currently implemented.

## Base URL and conventions

- Local base URL: `http://localhost:<backend-port>` (the backend mounts `/api/v1` routes directly).
- JSON requests use `Content-Type: application/json`, except the S3 upload itself.
- API responses use the envelope `{ "message": "...", "data": { ... } }`.
- Authenticated API requests use `Authorization: Bearer <accessToken>`.
- Login and account verification set an HTTP-only `refresh_token` cookie. Refresh and logout use that cookie; they do not accept a refresh token in the JSON body.
- `USER` and `ADMIN` role checks are enforced on the application and admin routes respectively.

## Authentication and common response shapes

### Safe user

The API returns user details without the password or email address:

```json
{
  "id": 17,
  "name": "Aanya Finds",
  "role": "USER",
  "status": "ACTIVE",
  "createdAt": "2026-12-05T10:00:00.000Z",
  "updatedAt": "2026-12-05T10:00:00.000Z"
}
```

### Business application

Application response objects include `id`, `status`, `revision`, submitted business fields, `submittedAt`, `documentCount`, `createdAt`, `updatedAt`, `document`, `history`, `review`, `decision`, and `processing`. Timestamps are ISO 8601 strings. `document`, `review`, `decision`, and `processing` may be `null`. The user endpoints do not include AI review details; the admin detail endpoint does.

Application statuses: `DRAFT`, `SUBMITTED`, `PROCESSING`, `AI_REVIEWED`, `APPROVED`, `REJECTED`, `PROCESSING_FAILED`.

## Endpoints

### Health

| Method and path | Access | Purpose |
|---|---|---|
| `GET /health` | Public | Liveness response. |

Success: `200 OK`

```json
{ "message": "Server is healthy", "data": { "status": "ok" } }
```

### Authentication

| Method and path | Access | Purpose |
|---|---|---|
| `POST /api/v1/auth/register` | Public | Create a pending user and send an account verification email. |
| `POST /api/v1/auth/login` | Public | Authenticate an active user. Returns an access token and sets the refresh cookie. |
| `PATCH /api/v1/auth/verify?token=<verification-token>` | Public | Verify the account; returns an access token and sets the refresh cookie. |
| `POST /api/v1/auth/refresh` | Refresh cookie | Issue a new access token. |
| `POST /api/v1/auth/logout` | Refresh cookie, if present | Clear the refresh cookie. |

#### Register

Request body:

```json
{ "name": "Aanya Finds", "email": "aanya@example.com", "password": "StrongPass1!" }
```

Validation: name is 2–80 characters; email must be valid; password must be at least 8 characters and contain uppercase, lowercase, digit, and special characters. Email is trimmed and lowercased.

Success: `201 Created`; `data` contains `{ "user": <safe-user> }`. The account starts with `PENDING` status. A duplicate email returns `409 Conflict`.

#### Login

Request body:

```json
{ "email": "aanya@example.com", "password": "StrongPass1!" }
```

Success: `200 OK`; `data` contains `{ "user": <safe-user>, "accessToken": "..." }`. The refresh token is not in the JSON response; it is set as the `refresh_token` cookie. Invalid credentials return `401`; pending or blocked accounts return `403`.

#### Verify account

Pass the emailed token as a query parameter. Success: `200 OK`; `data` contains `{ "user": <safe-user>, "accessToken": "..." }`, and the refresh token is set in the cookie. An invalid or expired token returns `400`.

#### Refresh access token

Send the `refresh_token` cookie. No request body is required. Success: `200 OK`; `data` contains `{ "user": <safe-user>, "accessToken": "..." }`. An absent or invalid cookie returns `401`; pending or blocked accounts return `403`.

#### Logout

No request body is required. The endpoint clears the `refresh_token` cookie and returns `200 OK` with `data: {}`.

### Business user applications

All routes below require a bearer access token with the `USER` role and an `ACTIVE` status claim. The middleware reads status from the signed token and returns `403 Forbidden` for `PENDING` or `BLOCKED` accounts. Status changes made after a token was issued are reflected after that access token expires and the user authenticates or refreshes again; the middleware does not query the database on each request.

| Method and path | Purpose |
|---|---|
| `POST /api/v1/business/applications` | Create a draft. |
| `GET /api/v1/business/applications` | List the signed-in user’s applications. |
| `GET /api/v1/business/applications/:applicationId` | Get one owned application. |
| `PATCH /api/v1/business/applications/:applicationId` | Update an owned draft. |
| `POST /api/v1/business/applications/:applicationId/upload-url` | Create a pending document and get S3 upload form details. |
| `POST /api/v1/business/applications/:applicationId/upload-complete` | Verify the uploaded object and mark it ready. |
| `POST /api/v1/business/applications/:applicationId/submit` | Submit the application and enqueue verification. |

Business details used by create and update:

```json
{
  "businessName": "Aanya Finds",
  "registrationNumber": "U62099DL5026PTC123456",
  "registrationExpiry": "2027-12-31",
  "ownerName": "Aanya Finds",
  "contactEmail": "aanya@example.com"
}
```

Validation: business name is 1–200 characters and restricted to letters/marks, spaces and common punctuation; registration number is exactly 21 uppercase alphanumeric characters after normalization; expiry is an ISO calendar date (`YYYY-MM-DD`); owner name is 1–160 characters with letters/marks and common name punctuation; contact email must be valid and is lowercased. `applicationId` must be a UUID.

#### Create draft

`POST /api/v1/business/applications`

Body: business details above. Success: `201 Created`; `data` contains `{ "application": <application-response> }`.

#### List and get applications

`GET /api/v1/business/applications` returns `200 OK` with `data.applications`, `data.statusCounts`, and `data.pageInfo`. Pagination is applied by the backend with four applications per page.

Query parameters: `page` (positive integer, defaults to `1`), `filter` (`ALL`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, or `DRAFT`; defaults to `ALL`), and optional `search` (business name, registration number, owner, or contact email). The response `pageInfo` contains `page`, `pageSize`, `total`, and `totalPages`. `statusCounts` contains account-wide counts for `all`, `review`, `verified`, and `rejected` applications.

Example: `GET /api/v1/business/applications?page=2&filter=UNDER_REVIEW&search=Lakeview`.

`GET /api/v1/business/applications/:applicationId` returns `200 OK` with `data.application`. A record not owned by the signed-in user is not available through this endpoint.

#### Update draft

`PATCH /api/v1/business/applications/:applicationId`

Body: the full business details object. Success: `200 OK`; `data` contains `{ "application": <application-response> }`. Updating is only allowed while the record is a draft; an unavailable or non-editable draft produces an error.

#### Request a document upload

`POST /api/v1/business/applications/:applicationId/upload-url`

Body:

```json
{ "originalFileName": "registration.pdf", "contentType": "application/pdf", "sizeBytes": 125000 }
```

Allowed types: `application/pdf` and `image/jpeg`, with matching `.pdf`, `.jpg`, or `.jpeg` extension. Size must be positive and no more than 5,000,000 bytes.

Success: `200 OK`; `data.upload` contains:

```json
{
  "documentId": "<uuid>",
  "uploadUrl": "<temporary S3 URL>",
  "fields": { "key": "...", "policy": "..." },
  "expiresInSeconds": 300
}
```

The actual `fields` and expiry are generated by the storage service. Upload the file directly to `uploadUrl` as multipart form data, including every returned `fields` entry and the file. This S3 request is not sent to the backend API and does not use the bearer token. The returned field names and values must be passed through unchanged.

#### Complete a document upload

`POST /api/v1/business/applications/:applicationId/upload-complete`

Body:

```json
{ "documentId": "<uuid returned by upload-url>" }
```

The backend checks the object exists and validates file size, content type, and file signature. Success: `200 OK`, with `data: {}`. Only a verified current document can be submitted.

#### Submit application

`POST /api/v1/business/applications/:applicationId/submit`

No request body is required. Success: `202 Accepted`; `data` contains `{ "application": <application-response> }`. Submission requires complete business details and a valid uploaded document; verification runs asynchronously.

### Admin review

All routes below require a bearer access token with the `ADMIN` role and an `ACTIVE` status claim. The middleware reads status from the signed token and returns `403 Forbidden` for `PENDING` or `BLOCKED` accounts. Status changes made after a token was issued are reflected after that access token expires and the user authenticates or refreshes again; the middleware does not query the database on each request.

| Method and path | Purpose |
|---|---|
| `GET /api/v1/admin/applications` | List and filter the review queue. |
| `GET /api/v1/admin/applications/:applicationId` | Get application, document, AI review and decision details. |
| `GET /api/v1/admin/applications/:applicationId/ai-audit` | Get paginated verification-step audit events for one application. |
| `POST /api/v1/admin/applications/:applicationId/decision` | Approve or reject an AI-reviewed application. |
| `POST /api/v1/admin/applications/:applicationId/retry` | Queue another verification attempt when allowed. |

#### List review queue

`GET /api/v1/admin/applications?page=1&status=AI_REVIEWED&search=Aanya`

Query parameters:

- `page`: integer, defaults to `1`, minimum `1`.
- `status`: optional `SUBMITTED`, `PROCESSING`, `AI_REVIEWED`, `APPROVED`, `REJECTED`, or `PROCESSING_FAILED`. `DRAFT` is not a valid queue filter.
- `search`: optional string up to 200 characters. Searches business name, registration number, owner name and contact email.
- Page size is fixed at **5** by the backend; it is not a request parameter.

Success: `200 OK`; `data` contains:

```json
{
  "applications": [],
  "statusCounts": {
    "DRAFT": 0,
    "SUBMITTED": 0,
    "PROCESSING": 0,
    "AI_REVIEWED": 0,
    "APPROVED": 0,
    "REJECTED": 0,
    "PROCESSING_FAILED": 0,
    "ALL": 0
  },
  "pageInfo": { "page": 1, "pageSize": 4, "total": 0, "totalPages": 1 }
}
```

`ALL` counts reviewable statuses and excludes drafts. `statusCounts` respects the search term but does not narrow to the selected `status`; `total` reflects both the requested status and search filters.

#### Get admin application details

`GET /api/v1/admin/applications/:applicationId`

The admin queue and detail endpoints include `review` data when available. The queue response does not create a document download URL, so its `document.downloadUrl` is `null`; this detail endpoint creates a temporary URL when a document is available.

Success: `200 OK`; `data.application` contains the application response. The review has extracted fields, deterministic field comparisons, AI findings, extracted document text, OCR engine, and Gemini model.

AI finding fields include `documentType`, `expectedDocument`, `missingFields`, `inconsistencies`, `suspiciousSignals`, `summary`, `recommendation` (`CLEAR` or `NEEDS_ATTENTION`), `authenticityDisclaimer`, and `mode` (`LIVE`, `MOCK`, or `UNAVAILABLE`). AI findings are advisory; the decision endpoint is a separate human action.

#### Get the AI verification audit

`GET /api/v1/admin/applications/:applicationId/ai-audit?page=1`

Returns the recorded processing steps for that application's verification job, grouped by attempt in the frontend. Events are ordered newest first by the API; each event includes its attempt number and timestamp.

Query parameter: `page` is a positive integer and defaults to `1`. The backend returns up to **50 events per page**.

Success: `200 OK`; `data.audit` contains:

```json
{
  "applicationId": "11111111-1111-4111-8111-111111111111",
  "events": [
    {
      "id": "55555555-5555-4555-8555-555555555555",
      "jobId": "33333333-3333-4333-8333-333333333333",
      "attempt": 2,
      "step": "AI_REVIEW",
      "outcome": "COMPLETED",
      "message": "AI advisory review completed.",
      "details": { "mode": "LIVE" },
      "createdAt": "2026-12-05T16:04:00.000Z"
    }
  ],
  "pageInfo": { "page": 1, "pageSize": 50, "total": 1, "totalPages": 1 }
}
```

`details` can be `null` or a JSON object containing safe metadata. The audit records processing steps and outcomes; it does not replace the saved AI review or the admin's final decision. An unknown application returns `404 Not Found`; the route requires an active admin token as described above.

#### Approve or reject

`POST /api/v1/admin/applications/:applicationId/decision`

Approve body:

```json
{ "outcome": "APPROVED", "reason": "Registration details verified." }
```

Reject body:

```json
{ "outcome": "REJECTED", "reason": "Registration number does not match the submitted document." }
```

`outcome` must be `APPROVED` or `REJECTED`. `reason` is optional for approval; rejection requires a non-empty reason. Maximum reason length is 4,000 characters.

Success: `200 OK`; `data.application` contains the updated application and decision. Decisions are only accepted when the application is ready for a final decision.

#### Retry verification

`POST /api/v1/admin/applications/:applicationId/retry`

No request body is required. Success: `202 Accepted`, `data: {}`. If the current application state cannot be retried, the backend returns `409 Conflict`.

## Error responses

Errors use the same envelope. For example:

```json
{
  "message": "Validation failed",
  "data": { "errors": [{ "field": "email", "message": "Invalid email" }] }
}
```

Common HTTP statuses returned by the backend:

| Status | Meaning |
|---|---|
| `400 Bad Request` | Invalid request/query values or verification token. Validation errors may include `data.errors`. |
| `401 Unauthorized` | Missing/invalid access token, invalid credentials, or missing/invalid refresh cookie. |
| `403 Forbidden` | Wrong role, pending account, or blocked account. |
| `404 Not Found` | Requested application/user/upload was not found or is not available to the caller. |
| `409 Conflict` | Duplicate email, invalid lifecycle action, incomplete submission, invalid document, or retry/decision not allowed. |
| `500 Internal Server Error` | Unexpected backend failure. The response uses a generic message. |

## Workflow notes

1. Register, then verify the emailed account token.
2. Log in and use the returned access token as a bearer token.
3. Create or update a draft.
4. Request an upload URL, upload the file directly to S3 using the returned multipart fields, then call `upload-complete`.
5. Submit the application. The API responds with `202`; verification is asynchronous.
6. Admins list the review queue, inspect AI advisory findings, then make the final approve/reject decision. The user-facing application status updates as processing and decisions complete.

