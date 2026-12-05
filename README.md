<div align="center">

# KYB Onboard 2026

**Full-stack Business Onboarding & KYB Verification Portal**

Businesses submit entity details and supporting registration documents via direct private S3 upload. An asynchronous verification worker runs OCR, deterministic field comparison, and advisory Gemini AI analysis — while human reviewers retain every final approval or rejection decision.

**Live application:** [https://kyb.ajaiiii.cloud/](https://kyb.ajaiiii.cloud/)

<br />

![Tech Stack Icons](https://skillicons.dev/icons?i=react,ts,vite,tailwind,redux,nodejs,express,postgres,prisma,aws,rabbitmq,docker,githubactions)

<br />

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_8-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-569A31?style=for-the-badge&logo=amazons3&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/CloudAMQP_RabbitMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## Demo Login Credentials

Use these demo-only accounts to review the live application. They should contain demo data only; do not reuse these passwords for personal or production accounts.

| Account | Email | Password |
| --- | --- | --- |
| User | `zmjjkk444@gmail.com` | `1q2w3e4r@A` |
| Admin | `kybadmin@gmail.com` | `kybadmin@123` |

## Overview

**KYB Onboard 2026** separates business onboarding, asynchronous document verification, and human compliance review into clear, decoupled layers:

1. **Submit & Upload**: Authenticated `USER` accounts create/edit drafts, upload a PDF or JPG/JPEG registration document (up to 5 MB) directly to private AWS S3 via presigned POST policies, preview it, and submit.
2. **Async Verification Worker**: Submissions save an outbox event in PostgreSQL, publish jobs via CloudAMQP (RabbitMQ), rasterize PDFs with `pdftoppm`, extract text via **Tesseract.js**, run deterministic field comparisons, and generate structured **advisory** findings with **Google Gemini** (or local mock mode).
3. **Human Review & Decision**: Authenticated `ADMIN` reviewers browse the application queue, inspect the original document, OCR/field comparison table, and AI advisory summary, then **Approve**, **Reject** (with a required reason), or **Retry** failed jobs.

```mermaid
flowchart LR
    User["Business User (React)"] -->|Create draft & submit| API["Express API"]
    User -->|Direct presigned POST| S3[("Private AWS S3")]
    API -->|Persist & outbox event| DB[("PostgreSQL (Prisma 8)")]
    DB -->|Outbox dispatch| MQ["CloudAMQP (RabbitMQ)"]
    MQ --> Worker["Verification Worker"]
    Worker -->|Fetch document| S3
    Worker -->|OCR + Field Compare + Gemini| Worker
    Worker -->|Save review & AI_REVIEWED| DB
    Admin["Admin Reviewer (React)"] -->|Inspect evidence & decide| API
```

### Architecture Diagram

![KYB verification architecture](docs/images/kyb-verification-architecture.png)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui (Radix UI + Lucide), React Router v7, Redux Toolkit, TanStack Query, React Hook Form, Zod, Axios |
| **Backend API** | Node.js 22, Express 5, TypeScript (`NodeNext`), InversifyJS, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Nodemailer |
| **Database** | PostgreSQL, Prisma 8 ORM (`contract.prisma` + versioned migrations) |
| **Async & Storage** | CloudAMQP (RabbitMQ + outbox + DLQ), AWS S3 (`@aws-sdk/client-s3`, presigned POST & signed GET URLs) |
| **OCR & AI** | Tesseract.js, Poppler (`pdftoppm`), Google Gemini API (with schema validation & `GEMINI_MOCK_MODE`) |
| **DevOps** | Docker, Docker Compose (`api` + `worker` services), GitHub Actions CI/CD |

---

## Application Lifecycle

```text
DRAFT ──▶ SUBMITTED ──▶ PROCESSING ──▶ AI_REVIEWED ──▶ APPROVED / REJECTED
                             │
                             ▼
                     PROCESSING_FAILED ──(admin retry)──▶ PROCESSING
```

- **Advisory AI only**: Gemini findings and deterministic comparisons assist reviewers and never automatically approve or reject an application.
- **Role-based access**: Single login flow (`/auth`) routes `USER` accounts to business onboarding and `ADMIN` accounts to the reviewer dashboard, backed by server-side JWT role authorization.

---

## Quick Start

### Prerequisites

- **Node.js 22+** and npm
- **PostgreSQL** database
- **Poppler (`pdftoppm`)** installed on your system path (for PDF OCR rasterization)
- **AWS S3 bucket** (private, with CORS configured for your frontend origin)
- **CloudAMQP / RabbitMQ** URL
- **Gemini API key** (optional locally — set `GEMINI_MOCK_MODE="true"` to run without calling Gemini)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Update DATABASE_URL, JWT secrets, SMTP, AWS S3, CloudAMQP, and Gemini settings in .env

npx prisma contract emit
npm run db:migrate
npm run dev:all
```

> `npm run dev:all` starts both the Express API (`:5000`) and the background verification worker together.

Optional scripts to seed an admin account or demo applications:

```bash
# Set KYB_ADMIN_EMAIL, KYB_ADMIN_PASSWORD (>= 12 chars), and KYB_ADMIN_NAME in backend/.env
npm run admin:seed
npm run demo:seed
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL defaults to http://localhost:5000/api/v1

npm run dev
```

### 3. Run with Docker Compose

```bash
# Builds and starts both the backend API and verification worker using ./backend/.env
docker compose up --build
```

---

## Verification & Tests

```bash
# Backend build & unit tests (workflow transitions, field comparison/extraction, mocked Gemini & worker)
cd backend
npm run build
npm test

# Frontend typecheck & production build
cd ../frontend
npm run build
```

---

## Project Structure

```text
KYB-Onboard-2026/
├── backend/
│   ├── prisma/                  # Prisma 8 contract schema & generated artifacts
│   ├── migrations/              # Prisma migrations and contract snapshots
│   ├── src/
│   │   ├── domain/              # Entities, repository contracts, status rules, comparison logic
│   │   ├── applications/        # Use cases, DTOs, mappers, OCR extraction, verification worker
│   │   ├── infrastructure/      # PostgreSQL repos, S3, CloudAMQP consumers, Tesseract OCR, Gemini, DI
│   │   ├── presentation/        # Express controllers, routers, auth/CORS/error middleware
│   │   ├── shared/              # Constants, Zod schemas, error & response helpers
│   │   └── scripts/             # Concurrent dev runner (devAll.mjs) & seed scripts
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/                 # Axios client, route paths/router, Redux store, Query provider
│   │   ├── components/          # Shared UI primitives, loader, confirmation dialog, error boundary
│   │   └── features/
│   │       ├── auth/            # Login, register, email verification, role guards
│   │       ├── home/            # Landing page, navbar, hero, lifecycle overview
│   │       ├── business/        # Multi-step KYB form, PDF/JPG upload preview, status tracking
│   │       └── admin/           # Reviewer queue, field comparisons, AI advisory panel, decisions
│   └── .env.example
├── docs/
│   ├── ARCHITECTURE.md          # Full submission, verification, and admin decision flow
│   ├── DATABASE-DATA-MODEL.md   # Database tables and relationships
│   └── AI_USAGE.md              # AI tools, assisted areas, and manual review notes
├── docker-compose.yml
└── docker-compose.prod.yml
```

---

## Documentation

- **Architecture Explanation**: See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the simple upload-to-worker flow, architecture image, and example database records.
- **AI Usage Notes**: See [docs/AI_USAGE.md](docs/AI_USAGE.md) for details on AI tools used, AI-assisted components, manual work, and review notes.
- **Database Data Model**: See [docs/DATABASE-DATA-MODEL.md](docs/DATABASE-DATA-MODEL.md) for table fields, constraints, and relationships.
