export interface NavItem {
  label: string;
  href: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
  highlights: readonly string[];
}

export interface LifecycleStage {
  id: "draft" | "submitted" | "ai_reviewed" | "decision";
  number: string;
  label: string;
  title: string;
  summary: string;
  allowedNext: string;
  guardRule: string;
}

export interface KybMetric {
  value: string;
  caption: string;
}

export interface AiCapability {
  id: string;
  tag: string;
  title: string;
  description: string;
}

export interface PreviewCheck {
  field: string;
  submittedValue: string;
  status: "Matched" | "Advisory";
}

export interface FooterColumn {
  heading: string;
  links: readonly NavItem[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Workflow", href: "#workflow" },
  { label: "Lifecycle", href: "#lifecycle" },
  { label: "By the Numbers", href: "#numbers" },
  { label: "AI Review", href: "#ai-review" },
];

export const SAMPLE_PREVIEW_CHECKS: readonly PreviewCheck[] = [
  {
    field: "Legal Business Name",
    submittedValue: "Northstar Logistics LLC",
    status: "Matched",
  },
  {
    field: "Registration Number",
    submittedValue: "REG-2026-88412",
    status: "Matched",
  },
  {
    field: "Registration Expiry Date",
    submittedValue: "2027-08-31",
    status: "Matched",
  },
  {
    field: "Supporting Document (PDF)",
    submittedValue: "certificate_of_good_standing.pdf",
    status: "Advisory",
  },
];

export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    step: "01",
    title: "Business Submission",
    description:
      "Applicants enter core business details, upload a registration PDF or image, and verify every field before submission.",
    highlights: [
      "Business name, registration number & expiry date",
      "Owner name, contact email & document upload",
      "Pre-submission review summary before locking",
    ],
  },
  {
    step: "02",
    title: "AI Preliminary Review",
    description:
      "An LLM review agent cross-checks form data against the uploaded document and produces a structured risk summary.",
    highlights: [
      "Verifies details against PDF or image evidence",
      "Flags discrepancies, expirations, or missing fields",
      "Falls back safely if the AI service fails or times out",
    ],
  },
  {
    step: "03",
    title: "Human Reviewer Decision",
    description:
      "Compliance reviewers filter applications by status, inspect submitted files alongside AI findings, and make the final call.",
    highlights: [
      "Status-filtered reviewer queue at a glance",
      "Side-by-side business details and AI risk output",
      "Explicit approve or reject decision by a human",
    ],
  },
];

export const LIFECYCLE_STAGES: readonly LifecycleStage[] = [
  {
    id: "draft",
    number: "01",
    label: "Draft",
    title: "Draft & Business Submission",
    summary:
      "Applicants enter business name, registration number, expiry date, owner name, and contact email, attach a registration PDF or image, and review before submitting.",
    allowedNext: "Draft → Submitted",
    guardRule: "Cannot jump to AI Reviewed or Final Decision before submission.",
  },
  {
    id: "submitted",
    number: "02",
    label: "Submitted",
    title: "Submitted & Locked for Review",
    summary:
      "Once confirmed, the application locks against edits and enters the preliminary AI review queue with strict server-side transition checks.",
    allowedNext: "Submitted → AI Reviewed",
    guardRule: "Applicant edits and premature human approvals are blocked.",
  },
  {
    id: "ai_reviewed",
    number: "03",
    label: "AI Reviewed",
    title: "AI Preliminary Verification",
    summary:
      "The AI agent cross-checks form inputs against the uploaded registration document, surfaces potential risks, and fails gracefully if the LLM errors.",
    allowedNext: "AI Reviewed → Approved / Rejected",
    guardRule: "AI only advises — it never approves or rejects an application.",
  },
  {
    id: "decision",
    number: "04",
    label: "Approved / Rejected",
    title: "Human Final Decision",
    summary:
      "Reviewers filter the dashboard by status, inspect submitted details alongside the AI review result, and record the final approval or rejection.",
    allowedNext: "Terminal State (Locked)",
    guardRule: "Finalized applications cannot revert back to Draft or Submitted.",
  },
];

export const KYB_METRICS: readonly KybMetric[] = [
  {
    value: "4",
    caption: "Guarded lifecycle stages from Draft to Final Decision",
  },
  {
    value: "100%",
    caption: "Final onboarding decisions owned by human compliance reviewers",
  },
  {
    value: "PDF + IMG",
    caption: "Registration documents verified alongside structured AI risk checks",
  },
];

export const AI_CAPABILITIES: readonly AiCapability[] = [
  {
    id: "cross-check",
    tag: "Verification",
    title: "Document-to-Form Cross-Check",
    description:
      "Compares entered business name, registration number, expiry date, and owner information directly against uploaded PDF or image files.",
  },
  {
    id: "structured-output",
    tag: "Clarity",
    title: "Structured Reviewer Summary",
    description:
      "Outputs normalized findings, confidence notes, and flagged risks in a deterministic schema reviewers can scan in seconds.",
  },
  {
    id: "resilience",
    tag: "Reliability",
    title: "Graceful AI Fallback Handling",
    description:
      "Handles LLM timeouts, malformed responses, or clearly labeled mock mode without blocking reviewer access or corrupting status.",
  },
  {
    id: "human-control",
    tag: "Governance",
    title: "Human-in-the-Loop Guarantee",
    description:
      "Strictly advisory AI review—automated checks never auto-approve or auto-reject an onboarding application.",
  },
];

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: "Portal",
    links: [
      { label: "Overview", href: "#top" },
      { label: "Onboarding Flow", href: "#workflow" },
      { label: "By the Numbers", href: "#numbers" },
    ],
  },
  {
    heading: "Applicant Flow",
    links: [
      { label: "Business Details", href: "#workflow" },
      { label: "Document Upload (PDF / IMG)", href: "#workflow" },
      { label: "Pre-Submit Review", href: "#lifecycle" },
    ],
  },
  {
    heading: "Application Lifecycle",
    links: [
      { label: "Draft & Submission", href: "#lifecycle" },
      { label: "AI Preliminary Review", href: "#lifecycle" },
      { label: "Transition Guards", href: "#lifecycle" },
    ],
  },
  {
    heading: "AI Agent",
    links: [
      { label: "Document Cross-Check", href: "#ai-review" },
      { label: "Structured Risk Output", href: "#ai-review" },
      { label: "Resilient Fallback", href: "#ai-review" },
    ],
  },
  {
    heading: "Reviewer",
    links: [
      { label: "Status Filter Queue", href: "#lifecycle" },
      { label: "Approve & Reject Controls", href: "#portal-access" },
      { label: "Human Final Authority", href: "#ai-review" },
    ],
  },
];
