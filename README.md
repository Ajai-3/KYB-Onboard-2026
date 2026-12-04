# KYB Onboard 2026 — Business Onboarding Portal

A full-stack **Business Onboarding & KYB Verification Portal** where businesses submit entity details and supporting registration documents, an AI review agent performs a preliminary document cross-check, and human compliance reviewers make the final approval or rejection decision.

---

## Overview & Core Requirements

1. **Business Submission**
   - Enter business details: business name, registration number, registration expiry date, owner name, and contact email.
   - Upload a supporting registration document (PDF or image).
   - Review entered details before submitting the application.

2. **Application Lifecycle**
   - Explicit status progression: `Draft` → `Submitted` → `AI Reviewed` → `Approved` / `Rejected`.
   - Invalid status transitions are prevented.

3. **AI Review Agent**
   - Triggered on submission using an LLM API to verify form details against the uploaded document and surface potential issues or risks.
   - Produces a structured review summary for quick inspection.
   - Fails gracefully if the AI service errors or returns unexpected output (with clearly labeled mock fallback support when enabled).
   - **Advisory only:** final approval or rejection always belongs to the human reviewer.

4. **Reviewer Dashboard**
   - List applications and filter by status.
   - Open an application to inspect submitted details, uploaded document, and AI review results, then approve or reject.

5. **Engineering Quality & Deliverables**
   - Modular TypeScript architecture across frontend and backend.
   - Input validation, consistent error handling, and automated core-logic tests (with mocked external AI calls).
   - No secrets committed (use `.env.example` files).
   - Repository deliverables include `README.md`, `AI_USAGE.md`, and a hosted end-to-end demo.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui (Radix UI + Lucide), React Router, Redux Toolkit, TanStack Query |
| **Backend** | Node.js, Express 5, TypeScript (`NodeNext`), `tsx` |

---

## Repository Structure

```text
KYB-Onboard-2026/
├── README.md
├── backend/
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── tsconfig.node.json
    ├── components.json
    └── src/
        ├── main.tsx                        # App bootstrap (Redux, QueryProvider, TooltipProvider, RouterProvider)
        ├── index.css                       # Single source of truth for design tokens & Tailwind v4 @theme
        ├── app/
        │   ├── api/                        # Axios instance & TanStack Query provider
        │   ├── hooks/                      # Shared hooks (e.g. use-mobile.ts)
        │   ├── lib/                        # Shared utilities
        │   ├── redux/                      # Store & auth slice
        │   └── router/                     # Route definitions (router.tsx)
        ├── components/
        │   ├── ui/                         # shadcn/ui primitives
        │   ├── error/                      # Route error boundary
        │   └── NotFound.tsx
        └── features/
            └── home/
                ├── data/homeContent.ts     # Typed home page content & lifecycle rules
                ├── components/             # Modular home sections (Navbar, Hero, Workflow, Lifecycle, AI, CTA, Footer)
                └── pages/Home.tsx
```

---

## Design System & Token Single Source of Truth

All visual tokens (color palette, typography scale, spacing, radii, and motion durations) are centralized in `frontend/src/index.css` (`:root` + `@theme inline`) so components consume semantic Tailwind utilities (`bg-midnight`, `bg-midnight-95`, `border-midnight-80`, `bg-snow`, `bg-surface-base`, `bg-lime-accent`, `text-snow`, `text-midnight-20`, `text-midnight-40`, `text-ink-dark`) instead of hardcoding hex values:

- **Midnight Teal Scale:** `#0b3139` (`--ds-midnight`), `#173b43` (`--ds-midnight-95`), `#3c5a61` (`--ds-midnight-80`), `#6d8388` (`--ds-midnight-60`), `#9dadb0` (`--ds-midnight-40`), `#ced6d7` (`--ds-midnight-20`)
- **Surfaces & Accents:** `#f8f8f8` (`--ds-snow`), `#ffffff` (`--ds-white`), `#000000` (`--ds-black`), `#a3f629` (`--ds-lime`)
- **Accessibility:** Designed around WCAG 2.2 AA contrast, keyboard-first navigation, skip-to-content link, and global `:focus-visible` outlines.

---

## Local Setup

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
```
*(Backend source routes, database models, AI review service, and test scripts are being built under `backend/src/`.)*