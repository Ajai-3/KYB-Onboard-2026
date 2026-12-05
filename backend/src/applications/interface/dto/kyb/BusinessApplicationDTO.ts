import type {
  AiReviewFindings,
  ApplicationStatus,
  BusinessDetails,
  DecisionOutcome,
  ExtractedBusinessFields,
  FieldComparison,
} from "../../../../domain/types/application.types.js";

export interface CreateBusinessApplicationDTO extends BusinessDetails {}

export interface UploadRequestDTO {
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface UploadUrlResultDTO {
  documentId: string;
  uploadUrl: string;
  fields: Record<string, string>;
  expiresInSeconds: number;
}

export interface ApplicationResponseDTO {
  id: string;
  status: ApplicationStatus;
  revision: number;
  businessName: string;
  registrationNumber: string;
  registrationExpiry: string;
  ownerName: string;
  contactEmail: string;
  submittedAt: string | null;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
  document: {
    id: string;
    fileName: string;
    contentType: string;
    sizeBytes: number;
    downloadUrl: string | null;
  } | null;
  history: Array<{ status: ApplicationStatus; createdAt: string }>;
  review: {
    extractedFields: ExtractedBusinessFields;
    comparisons: FieldComparison[];
    aiFindings: AiReviewFindings;
    extractedText: string;
    ocrEngine: string;
    geminiModel: string;
  } | null;
  decision: {
    outcome: DecisionOutcome;
    reason: string | null;
    createdAt: string;
  } | null;
  processing: {
    status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
    attempts: number;
    message: string | null;
  } | null;
}

export interface ReviewQueueResponseDTO {
  applications: ApplicationResponseDTO[];
  statusCounts: Record<ApplicationStatus | "ALL", number>;
  pageInfo: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface OwnedApplicationPageDTO {
  applications: ApplicationResponseDTO[];
  statusCounts: { all: number; review: number; verified: number; rejected: number };
  pageInfo: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface AdminAiReviewAuditEventDTO {
  id: string;
  jobId: string;
  attempt: number;
  step: string;
  outcome: string;
  message: string;
  details: Record<string, string | number | boolean | null> | null;
  createdAt: string;
}

export interface AdminAiReviewAuditPageDTO {
  applicationId: string;
  events: AdminAiReviewAuditEventDTO[];
  pageInfo: { page: number; pageSize: number; total: number; totalPages: number };
}
