import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { inject, injectable } from "inversify";
import type { IBusinessApplicationRepository, VerificationJobPayload } from "../../domain/repositories/IBusinessApplicationRepository.js";
import { APPLICATION_STATUS } from "../../domain/types/application.types.js";
import { compareBusinessFields } from "../../domain/services/compareBusinessFields.js";
import { ConflictError } from "../../domain/error/ConflictError.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import type { IObjectStorageService } from "../interface/services/IObjectStorageService.js";
import type { IDocumentTextExtractor } from "../interface/services/IDocumentTextExtractor.js";
import type { IAiBusinessReviewService } from "../interface/services/IAiBusinessReviewService.js";
import { extractBusinessFields } from "./extractBusinessFields.js";
import { env } from "../../infrastructure/config/env.js";
import type { IBusinessVerificationWorker } from "../interface/services/IBusinessVerificationWorker.js";
import { logger } from "../../shared/utils/logger.js";

@injectable()
export class BusinessVerificationWorker implements IBusinessVerificationWorker {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
    @inject(TYPES.IDocumentTextExtractor)
    private readonly textExtractor: IDocumentTextExtractor,
    @inject(TYPES.IAiBusinessReviewService)
    private readonly aiReview: IAiBusinessReviewService,
  ) {}

  async process(job: VerificationJobPayload): Promise<void> {
    const attempt = await this.repository.claimVerification(job.jobId, job.applicationId);
    if (attempt === null) return;

    try {
      const record = await this.repository.findForReview(job.applicationId);
      if (!record || !record.document) throw new ConflictError(ERROR_MESSAGES.SUBMITTED_DOCUMENT_UNAVAILABLE);
      if (record.application.status !== APPLICATION_STATUS.PROCESSING) return;

      const document = await this.objectStorage.getObject(record.document.objectKey);
      const extractedText = await this.textExtractor.extractText(document, record.document.contentType);
      logger.info("Verification document extracted", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        contentType: record.document.contentType,
        documentBytes: document.length,
        extractedCharacterCount: extractedText.length,
      });
      const extractedFields = extractBusinessFields(extractedText);
      const submitted = {
        businessName: record.application.businessName,
        registrationNumber: record.application.registrationNumber,
        registrationExpiry: record.application.registrationExpiry,
        ownerName: record.application.ownerName,
        contactEmail: record.application.contactEmail,
      };
      const comparisons = compareBusinessFields(submitted, extractedFields);
      const aiFindings = await this.aiReview.review({
        submitted,
        extracted: extractedFields,
        comparisons,
        extractedText,
      });

      await this.repository.saveVerificationResult({
        applicationId: job.applicationId,
        jobId: job.jobId,
        extractedFields,
        comparisons,
        aiFindings,
        extractedText,
        ocrEngine: this.textExtractor.engineName,
        geminiModel: this.aiReview.modelName,
      });
    } catch (error) {
      logger.error("Business verification job failed", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        errorType: error instanceof Error ? error.name : "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      const retryAt = attempt < env.kyb.maxAttempts ? this.retryTime(attempt) : null;
      await this.repository.failVerification(
        job.jobId,
        job.applicationId,
        "VERIFICATION_PROCESSING_FAILED",
        env.kyb.maxAttempts,
        retryAt,
      );
    }
  }

  private retryTime(attempt: number): Date {
    const backoffMs = Math.min(30_000 * 2 ** Math.max(0, attempt - 1), 5 * 60_000);
    const jitterMs = Math.floor(Math.random() * Math.min(backoffMs / 2, 30_000));
    return new Date(Date.now() + backoffMs + jitterMs);
  }
}
