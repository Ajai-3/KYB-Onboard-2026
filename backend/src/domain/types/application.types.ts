export const APPLICATION_STATUS = {
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  PROCESSING: "PROCESSING",
  AI_REVIEWED: "AI_REVIEWED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PROCESSING_FAILED: "PROCESSING_FAILED",
} as const;

export type ApplicationStatus =
  (typeof APPLICATION_STATUS)[keyof typeof APPLICATION_STATUS];

export const DOCUMENT_STATUS = {
  PENDING_UPLOAD: "PENDING_UPLOAD",
  READY: "READY",
  REJECTED: "REJECTED",
} as const;

export type ApplicationDocumentStatus =
  (typeof DOCUMENT_STATUS)[keyof typeof DOCUMENT_STATUS];

export const VERIFICATION_JOB_STATUS = {
  QUEUED: "QUEUED",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;

export type VerificationJobStatus =
  (typeof VERIFICATION_JOB_STATUS)[keyof typeof VERIFICATION_JOB_STATUS];

export const VERIFICATION_EVENT_TYPE = {
  REQUESTED: "VERIFICATION_REQUESTED",
  DEAD_LETTER: "VERIFICATION_DEAD_LETTER",
} as const;

export type VerificationEventType =
  (typeof VERIFICATION_EVENT_TYPE)[keyof typeof VERIFICATION_EVENT_TYPE];

export const DECISION_OUTCOME = {
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;

export type DecisionOutcome =
  (typeof DECISION_OUTCOME)[keyof typeof DECISION_OUTCOME];

export const COMPARISON_RESULT = {
  MATCH: "MATCH",
  MISMATCH: "MISMATCH",
  MISSING: "MISSING",
} as const;

export type ComparisonResult =
  (typeof COMPARISON_RESULT)[keyof typeof COMPARISON_RESULT];

export interface BusinessDetails {
  businessName: string;
  registrationNumber: string;
  registrationExpiry: string;
  ownerName: string;
  contactEmail: string;
}

export interface ExtractedBusinessFields {
  businessName: string | null;
  registrationNumber: string | null;
  registrationExpiry: string | null;
  ownerName: string | null;
  contactEmail: string | null;
}

export interface FieldComparison {
  field: keyof BusinessDetails;
  result: ComparisonResult;
  submittedValue: string;
  extractedValue: string | null;
}

export interface AiReviewFindings {
  documentType: string;
  expectedDocument: boolean;
  missingFields: string[];
  inconsistencies: Array<{ field: string; explanation: string }>;
  suspiciousSignals: string[];
  summary: string;
  recommendation: "CLEAR" | "NEEDS_ATTENTION";
  authenticityDisclaimer: string;
  mode: "LIVE" | "MOCK" | "UNAVAILABLE";
}

export interface AiBusinessReviewResponse extends AiReviewFindings {
  extractedFields?: ExtractedBusinessFields;
}

export function canTransitionApplication(
  current: ApplicationStatus,
  next: ApplicationStatus,
): boolean {
  const transitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
    [APPLICATION_STATUS.DRAFT]: [APPLICATION_STATUS.SUBMITTED],
    [APPLICATION_STATUS.SUBMITTED]: [
      APPLICATION_STATUS.PROCESSING,
      APPLICATION_STATUS.PROCESSING_FAILED,
    ],
    [APPLICATION_STATUS.PROCESSING]: [
      APPLICATION_STATUS.AI_REVIEWED,
      APPLICATION_STATUS.PROCESSING_FAILED,
    ],
    [APPLICATION_STATUS.AI_REVIEWED]: [
      APPLICATION_STATUS.APPROVED,
      APPLICATION_STATUS.REJECTED,
    ],
    [APPLICATION_STATUS.APPROVED]: [],
    [APPLICATION_STATUS.REJECTED]: [],
    [APPLICATION_STATUS.PROCESSING_FAILED]: [APPLICATION_STATUS.PROCESSING],
  };

  return transitions[current].includes(next);
}
