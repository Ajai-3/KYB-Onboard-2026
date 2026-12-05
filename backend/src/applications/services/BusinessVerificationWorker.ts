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
    logger.debug("Verification job received by worker", {
      applicationId: job.applicationId,
      jobId: job.jobId,
    });
    const attempt = await this.repository.claimVerification(job.jobId, job.applicationId);
    if (attempt === null) {
      logger.debug("Verification job was not claimed; skipping", {
        applicationId: job.applicationId,
        jobId: job.jobId,
      });
      return;
    }
    logger.debug("Verification job claimed", {
      applicationId: job.applicationId,
      jobId: job.jobId,
      attempt,
    });

    try {
      const record = await this.repository.findForReview(job.applicationId);
      if (!record || !record.document) {
        throw new ConflictError(ERROR_MESSAGES.SUBMITTED_DOCUMENT_UNAVAILABLE);
      }
      if (record.application.status !== APPLICATION_STATUS.PROCESSING) {
        logger.debug("Verification job skipped because application is not processing", {
          applicationId: job.applicationId,
          jobId: job.jobId,
          applicationStatus: record.application.status,
        });
        return;
      }

      logger.debug("Downloading submitted document from object storage", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        contentType: record.document.contentType,
      });
      const document = await this.objectStorage.getObject(record.document.objectKey);
      logger.debug("Submitted document downloaded", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        documentBytes: document.length,
        pdfSignature: document.subarray(0, 5).toString("ascii"),
      });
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
      logger.debug("Deterministic document comparisons completed", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        extractedCharacterCount: extractedText.length,
        comparisonCount: comparisons.length,
        matchedCount: comparisons.filter((item) => item.result === "MATCH").length,
        missingCount: comparisons.filter((item) => item.result === "MISSING").length,
      });
      logger.debug("AI advisory review started", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        model: this.aiReview.modelName,
      });
      const aiFindings = await this.aiReview.review({
        submitted,
        extracted: extractedFields,
        comparisons,
        extractedText,
      });
      logger.debug("AI advisory review completed", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        mode: aiFindings.mode,
        recommendation: aiFindings.recommendation,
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
      logger.debug("Verification result saved", {
        applicationId: job.applicationId,
        jobId: job.jobId,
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
