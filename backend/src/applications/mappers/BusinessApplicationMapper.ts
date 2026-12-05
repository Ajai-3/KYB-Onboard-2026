import type { ApplicationResponseDTO } from "../interface/dto/kyb/BusinessApplicationDTO.js";
import type { BusinessApplicationRecord } from "../../domain/repositories/IBusinessApplicationRepository.js";
import { APPLICATION_STATUS, VERIFICATION_JOB_STATUS } from "../../domain/types/application.types.js";

export function toApplicationResponse(
  record: BusinessApplicationRecord,
  downloadUrl: string | null,
  includeReview = false,
): ApplicationResponseDTO {
  const { application, document, documentCount, history, review, decision, job } = record;

  return {
    id: application.id,
    status: application.status,
    revision: application.revision,
    businessName: application.businessName,
    registrationNumber: application.registrationNumber,
    registrationExpiry: application.registrationExpiry,
    ownerName: application.ownerName,
    contactEmail: application.contactEmail,
    submittedAt: application.submittedAt?.toISOString() ?? null,
    documentCount,
    createdAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString(),
    document: document
      ? {
          id: document.id,
          fileName: document.originalFileName,
          contentType: document.contentType,
          sizeBytes: document.sizeBytes,
          downloadUrl,
        }
      : null,
    history: history.map((item) => ({
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    })),
    // A retry leaves the previous review row in the database until the new
    // AI result is saved. Do not expose that old table/report while a new run
    // is pending or has failed.
    review: includeReview
      && job?.status === VERIFICATION_JOB_STATUS.COMPLETED
      && (
        application.status === APPLICATION_STATUS.AI_REVIEWED
        || application.status === APPLICATION_STATUS.APPROVED
        || application.status === APPLICATION_STATUS.REJECTED
      )
      ? review
      : null,
    decision: decision
      ? { outcome: decision.outcome, reason: decision.reason, createdAt: decision.createdAt.toISOString() }
      : null,
    processing: job
      ? {
          status: job.status,
          attempts: job.attempts,
          message: job.lastErrorCode,
        }
      : null,
  };
}
