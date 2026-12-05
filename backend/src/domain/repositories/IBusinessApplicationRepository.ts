import type { BusinessApplicationEntity } from "../entities/BusinessApplication.js";
import type { ApplicationDocumentEntity } from "../entities/ApplicationDocument.js";
import type {
  AiReviewFindings,
  ApplicationStatus,
  BusinessDetails,
  DecisionOutcome,
  ExtractedBusinessFields,
  FieldComparison,
  VerificationEventType,
} from "../types/application.types.js";

export interface ApplicationStatusHistoryItem {
  status: ApplicationStatus;
  createdAt: Date;
}

export interface BusinessApplicationRecord {
  application: BusinessApplicationEntity;
  document: ApplicationDocumentEntity | null;
  documentCount: number;
  history: ApplicationStatusHistoryItem[];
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
    reviewerId: number;
    reason: string | null;
    createdAt: Date;
  } | null;
  job: {
    status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
    attempts: number;
    lastErrorCode: string | null;
  } | null;
}

export interface ReviewQueuePage {
  applications: BusinessApplicationRecord[];
  total: number;
  statusCounts: Record<ApplicationStatus | "ALL", number>;
  page: number;
  pageSize: number;
}

export type OwnedApplicationFilter = "ALL" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "DRAFT";

export interface OwnedApplicationPage {
  applications: BusinessApplicationRecord[];
  total: number;
  statusCounts: { all: number; review: number; verified: number; rejected: number };
  page: number;
  pageSize: number;
}

export type AiReviewAuditStep =
  | "DOCUMENT_DOWNLOAD"
  | "TEXT_EXTRACTION"
  | "AI_REVIEW"
  | "FIELD_COMPARISON"
  | "REVIEW_SAVE"
  | "VERIFICATION";

export type AiReviewAuditOutcome =
  | "STARTED"
  | "COMPLETED"
  | "FAILED"
  | "SKIPPED"
  | "RETRY_SCHEDULED";

export type AiReviewAuditDetails = Record<string, string | number | boolean | null>;

export interface AiReviewAuditEventInput {
  applicationId: string;
  jobId: string;
  attempt: number;
  step: AiReviewAuditStep;
  outcome: AiReviewAuditOutcome;
  message: string;
  details?: AiReviewAuditDetails;
}

export interface AiReviewAuditEventRecord extends Omit<AiReviewAuditEventInput, "details"> {
  id: string;
  details: AiReviewAuditDetails | null;
  createdAt: Date;
}

export interface AiReviewAuditPage {
  events: AiReviewAuditEventRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateDraftInput extends BusinessDetails {
  ownerId: number;
}

export interface CreateUploadInput {
  id: string;
  applicationId: string;
  ownerId: number;
  objectKey: string;
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface VerificationJobPayload {
  jobId: string;
  applicationId: string;
}

export interface IBusinessApplicationRepository {
  createDraft(input: CreateDraftInput): Promise<BusinessApplicationEntity>;
  updateDraft(
    applicationId: string,
    ownerId: number,
    input: BusinessDetails,
  ): Promise<BusinessApplicationEntity | null>;
  findOwned(
    applicationId: string,
    ownerId: number,
  ): Promise<BusinessApplicationRecord | null>;
  listOwned(input: {
    ownerId: number;
    page: number;
    pageSize: number;
    filter: OwnedApplicationFilter;
    search?: string;
  }): Promise<OwnedApplicationPage>;
  listForReview(input: {
    status?: ApplicationStatus;
    page: number;
    pageSize: number;
    search?: string;
  }): Promise<ReviewQueuePage>;
  findForReview(applicationId: string): Promise<BusinessApplicationRecord | null>;
  recordAiReviewAuditEvent(input: AiReviewAuditEventInput): Promise<void>;
  listAiReviewAuditEvents(applicationId: string, page: number, pageSize: number): Promise<AiReviewAuditPage | null>;
  createUpload(input: CreateUploadInput): Promise<ApplicationDocumentEntity>;
  findPendingUpload(
    applicationId: string,
    ownerId: number,
    documentId: string,
  ): Promise<ApplicationDocumentEntity | null>;
  markUploadReady(
    applicationId: string,
    ownerId: number,
    documentId: string,
    sizeBytes: number,
    checksum: string,
  ): Promise<{ document: ApplicationDocumentEntity; previousObjectKey: string | null } | null>;
  submit(applicationId: string, ownerId: number): Promise<BusinessApplicationEntity | null>;
  claimVerification(jobId: string, applicationId: string): Promise<number | null>;
  saveVerificationResult(input: {
    applicationId: string;
    jobId: string;
    extractedFields: ExtractedBusinessFields;
    comparisons: FieldComparison[];
    aiFindings: AiReviewFindings;
    extractedText: string;
    ocrEngine: string;
    geminiModel: string;
  }): Promise<void>;
  failVerification(
    jobId: string,
    applicationId: string,
    errorCode: string,
    maxAttempts: number,
    retryAt: Date | null,
  ): Promise<void>;
  retryVerification(applicationId: string, actorUserId: number): Promise<boolean>;
  decide(
    applicationId: string,
    reviewerId: number,
    outcome: DecisionOutcome,
    reason: string,
  ): Promise<BusinessApplicationEntity | null>;
  claimOutboxEvent(): Promise<{
    id: string;
    eventType: VerificationEventType;
    payload: VerificationJobPayload;
    attempts: number;
  } | null>;
  markOutboxPublished(id: string): Promise<void>;
  markOutboxFailed(id: string, availableAt: Date, errorCode: string): Promise<void>;
}
