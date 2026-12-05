# AI Usage Notes

Approximately **50% of the codebase** was built with AI assistance, and **50% was written and reviewed manually**. The initial project setup, folder structure, core authentication/login flow, and design patterns were created manually first; AI tools were then used for faster development by explaining the logic and existing architecture so generated code followed the same conventions.

---

## AI Tools Used & Parts Assisted

| Tool | Role |
| --- | --- |
| **Claude** & **ChatGPT** | Used for research—exploring KYB verification workflows, comparing architecture options for S3 presigned uploads, CloudAMQP queues, OCR pipelines, and advisory AI integration. |
| **Codex** & **Antigravity (free version)** | Used for faster implementation once the base project structure and patterns were established—following the logic and design pattern I outlined to complete boilerplate, constants, utilities, and frontend UI components. |

### Specific Areas Assisted by AI

- **Interfaces, DTOs, Mappers & Utilities**: Given the core business logic and existing structure, AI completed TypeScript interfaces, DTO types, entity/row mappers, Zod schemas, worker/unit test scaffolding, and utility helpers following the same repository conventions.
- **Centralized Constants & Status/Message Files**:
  - **Backend**: API route constants (`backend/src/shared/constants/apiRoutes.ts`), HTTP status codes (`backend/src/shared/constants/HttpStatus.ts`), response messages (`backend/src/shared/constants/responseMessages.ts`), error messages (`backend/src/shared/constants/errorMessages.ts`), validation messages (`backend/src/shared/constants/validationMessages.ts`), storage error codes (`backend/src/shared/constants/storageErrorCodes.ts`), and RabbitMQ constants (`backend/src/infrastructure/queue/rabbitMqConstants.ts`).
  - **Frontend**: Route paths (`frontend/src/app/router/routePaths.ts`), API route helpers (`frontend/src/app/api/apiRoutes.ts`), API error messages (`frontend/src/app/api/errorMessages.ts`), HTTP status codes (`frontend/src/constants/HttpStatus.ts`), and business validation messages (`frontend/src/features/business/schemas/validationMessages.ts`).
- **Frontend UI Implementation**: Built the complex React UI (multi-step business onboarding, PDF/JPG upload preview, status tracking, and admin review workspace) by providing [DESIGN.md](../frontend/docs/DESIGN.md) and [SKILL.md](../frontend/docs/SKILL.md) (located in `frontend/docs/`) to guide styling, tokens, and layout structure.

*(In the application itself, the backend worker calls the Google Gemini API strictly for structured **advisory** review findings, while Tesseract.js runs deterministic OCR. The browser never receives Gemini credentials.)*

---

## Manual Work & Review

- **Initial Project Setup & Folder Structure (Written Manually)**: Created and configured the initial backend and frontend repositories, Clean Architecture layer structure (`domain`, `applications`, `infrastructure`, `presentation`, `shared`), feature-oriented frontend folder layout, and architectural patterns manually before introducing AI assistance.
- **Authentication & Login Flow (Written Manually)**: Implemented the login, registration, email verification, JWT access/refresh token rotation, cookie management, and role-based session flow (`USER` / `ADMIN`) manually for full control over security and auth behavior.
- **Core Business Logic & Architecture Direction**: Designed and explained the KYB application lifecycle transitions (`DRAFT` → `SUBMITTED` → `PROCESSING` → `AI_REVIEWED` → `APPROVED` / `REJECTED`, plus `PROCESSING_FAILED` retry), deterministic field comparisons, and the rule that human admins make every final decision so AI followed the intended design pattern.
- **Manual Review of AI Output**: Reviewed all AI-generated interfaces, DTOs, mappers, utility/constant files, and frontend UI components against [DESIGN.md](../frontend/docs/DESIGN.md), [SKILL.md](../frontend/docs/SKILL.md), Clean Architecture boundaries, and TypeScript/unit-test checks (`npm run build`, `npm test`).
