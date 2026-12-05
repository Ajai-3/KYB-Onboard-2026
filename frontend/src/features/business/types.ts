export type ApplicationStatus = "DRAFT" | "SUBMITTED" | "PROCESSING" | "AI_REVIEWED" | "APPROVED" | "REJECTED" | "PROCESSING_FAILED";
export interface BusinessDetails {
  businessName: string;
  registrationNumber: string;
  registrationExpiry: string;
  ownerName: string;
  contactEmail: string;
}
export interface BusinessApplication extends BusinessDetails {
  id: string;
  status: ApplicationStatus;
  revision: number;
  submittedAt: string | null;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
  document: { id: string; fileName: string; contentType: string; sizeBytes: number; downloadUrl: string | null } | null;
  history: Array<{ status: ApplicationStatus; createdAt: string }>;
  review: {
    extractedFields: Record<string, string | null>;
    comparisons: Array<{ field: string; result: "MATCH" | "MISMATCH" | "MISSING"; submittedValue: string; extractedValue: string | null }>;
    aiFindings: { documentType: string; expectedDocument: boolean; missingFields: string[]; inconsistencies: Array<{ field: string; explanation: string }>; suspiciousSignals: string[]; summary: string; recommendation: "CLEAR" | "NEEDS_ATTENTION"; authenticityDisclaimer: string; mode: "LIVE" | "MOCK" | "UNAVAILABLE" };
    extractedText: string;
    ocrEngine: string;
    geminiModel: string;
  } | null;
  decision: { outcome: "APPROVED" | "REJECTED"; reason: string | null; createdAt: string } | null;
  processing: { status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED"; attempts: number; message: string | null } | null;
}
export interface ApiEnvelope<T> { message: string; data: T }
export interface OwnedApplicationsPage {
  applications: BusinessApplication[];
  statusCounts: { all: number; review: number; verified: number; rejected: number };
  pageInfo: { page: number; pageSize: number; total: number; totalPages: number };
}
export const EMPTY_DETAILS: BusinessDetails = { businessName: "", registrationNumber: "", registrationExpiry: "", ownerName: "", contactEmail: "" };
export const STATUS_LABEL: Record<ApplicationStatus, string> = { DRAFT: "Draft", SUBMITTED: "Under review", PROCESSING: "Under review", AI_REVIEWED: "Under review", APPROVED: "Verified", REJECTED: "Rejected", PROCESSING_FAILED: "Under review" };
