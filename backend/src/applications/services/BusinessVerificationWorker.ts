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
    console.log("[KYB FLOW] Worker received verification job", {
      applicationId: job.applicationId,
      jobId: job.jobId,
    });
    const attempt = await this.repository.claimVerification(job.jobId, job.applicationId);
    if (attempt === null) {
      console.log("[KYB FLOW] Job was not claimable; skipping", { jobId: job.jobId });
      return;
    }

    try {
      console.log("[KYB FLOW] Loading submitted application", {
        applicationId: job.applicationId,
        attempt,
      });
      const record = await this.repository.findForReview(job.applicationId);
      if (!record || !record.document) throw new ConflictError(ERROR_MESSAGES.SUBMITTED_DOCUMENT_UNAVAILABLE);
      if (record.application.status !== APPLICATION_STATUS.PROCESSING) {
        console.log("[KYB FLOW] Application is not in PROCESSING status; skipping", {
          applicationId: job.applicationId,
          status: record.application.status,
        });
        return;
      }

      console.log("[KYB FLOW] Downloading document from object storage", {
        applicationId: job.applicationId,
        contentType: record.document.contentType,
      });
      const document = await this.objectStorage.getObject(record.document.objectKey);
      console.log("[KYB FLOW] Document downloaded", {
        applicationId: job.applicationId,
        bytes: document.length,
        pdfSignature: document.subarray(0, 5).toString("ascii"),
      });
      const extractedText = await this.textExtractor.extractText(document, record.document.contentType);
      console.log("[KYB FLOW] Document extraction finished", {
        applicationId: job.applicationId,
        engine: this.textExtractor.engineName,
        extractedCharacters: extractedText.length,
      });
      logger.info("Verification document extracted", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        contentType: record.document.contentType,
        documentBytes: document.length,
        extractedCharacterCount: extractedText.length,
      });
      if (extractedText.trim() === "B=") {
        console.log("[KYB FLOW] OCR returned only B=; stopping before AI review", {
          applicationId: job.applicationId,
        });
        throw new ConflictError(ERROR_MESSAGES.OCR_OUTPUT_UNUSABLE);
      }

      const extractedFields = extractBusinessFields(extractedText);
      const submitted = {
        businessName: record.application.businessName,
        registrationNumber: record.application.registrationNumber,
        registrationExpiry: record.application.registrationExpiry,
        ownerName: record.application.ownerName,
        contactEmail: record.application.contactEmail,
      };
      const comparisons = compareBusinessFields(submitted, extractedFields);
      console.log("[KYB FLOW] Field comparison finished", {
        applicationId: job.applicationId,
        total: comparisons.length,
        matches: comparisons.filter((item) => item.result === "MATCH").length,
        mismatches: comparisons.filter((item) => item.result === "MISMATCH").length,
        missing: comparisons.filter((item) => item.result === "MISSING").length,
      });
      console.log("[KYB FLOW] Starting AI advisory review", { applicationId: job.applicationId });
      const aiFindings = await this.aiReview.review({
        submitted,
        extracted: extractedFields,
        comparisons,
        extractedText,
      });
      console.log("[KYB FLOW] AI advisory review finished", {
        applicationId: job.applicationId,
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
      console.log("[KYB FLOW] Verification result saved", { applicationId: job.applicationId });
    } catch (error) {
      console.log("[KYB FLOW] Verification processing failed", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        error: error instanceof Error ? error.message : String(error),
      });
      logger.error("Business verification job failed", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        errorType: error instanceof Error ? error.name : "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      const isUnusableOcrOutput = error instanceof ConflictError
        && error.message === ERROR_MESSAGES.OCR_OUTPUT_UNUSABLE;
      const retryAt = !isUnusableOcrOutput && attempt < env.kyb.maxAttempts
        ? this.retryTime(attempt)
        : null;
      await this.repository.failVerification(
        job.jobId,
        job.applicationId,
        isUnusableOcrOutput ? "OCR_OUTPUT_UNUSABLE" : "VERIFICATION_PROCESSING_FAILED",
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
