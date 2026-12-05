import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { inject, injectable } from "inversify";
import type { IBusinessApplicationRepository, VerificationJobPayload } from "../../domain/repositories/IBusinessApplicationRepository.js";
import {
  APPLICATION_STATUS,
  COMPARISON_RESULT,
  type AiReviewFindings,
  type ExtractedBusinessFields,
  type FieldComparison,
} from "../../domain/types/application.types.js";
import { compareBusinessFields } from "../../domain/services/compareBusinessFields.js";
import { ConflictError } from "../../domain/error/ConflictError.js";
import { TYPES } from "../../infrastructure/invercify/types.js";
import type { IObjectStorageService } from "../interface/services/IObjectStorageService.js";
import type { IDocumentTextExtractor } from "../interface/services/IDocumentTextExtractor.js";
import type { IAiBusinessReviewService } from "../interface/services/IAiBusinessReviewService.js";
import { env } from "../../infrastructure/config/env.js";
import type { IBusinessVerificationWorker } from "../interface/services/IBusinessVerificationWorker.js";
import { logger } from "../../shared/utils/logger.js";
import type { AiReviewAuditStep } from "../../domain/repositories/IBusinessApplicationRepository.js";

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
    logger.info("Worker received verification job", {
      applicationId: job.applicationId,
      jobId: job.jobId,
    });
    const attempt = await this.repository.claimVerification(job.jobId, job.applicationId);
    if (attempt === null) {
      logger.info("Verification job was not claimable; skipping", { jobId: job.jobId });
      return;
    }

    await this.audit(job, attempt, "VERIFICATION", "STARTED", "Worker claimed the verification job.");
    let currentStep: AiReviewAuditStep = "DOCUMENT_DOWNLOAD";

    try {
      logger.info("Loading submitted application", {
        applicationId: job.applicationId,
        attempt,
      });
      const record = await this.repository.findForReview(job.applicationId);
      if (!record || !record.document) throw new ConflictError(ERROR_MESSAGES.SUBMITTED_DOCUMENT_UNAVAILABLE);
      if (record.application.status !== APPLICATION_STATUS.PROCESSING) {
        logger.info("Application is not in PROCESSING status; skipping verification", {
          applicationId: job.applicationId,
          status: record.application.status,
        });
        return;
      }

      logger.info("Downloading document from object storage", {
        applicationId: job.applicationId,
        contentType: record.document.contentType,
      });
      await this.audit(job, attempt, currentStep, "STARTED", "Downloading the submitted document from object storage.", {
        contentType: record.document.contentType,
      });
      const document = await this.objectStorage.getObject(record.document.objectKey);
      logger.info("Document downloaded", {
        applicationId: job.applicationId,
        bytes: document.length,
        pdfSignature: document.subarray(0, 5).toString("ascii"),
      });
      await this.audit(job, attempt, currentStep, "COMPLETED", "Document downloaded.", {
        contentType: record.document.contentType,
        bytes: document.length,
      });
      currentStep = "TEXT_EXTRACTION";
      await this.audit(job, attempt, currentStep, "STARTED", "Extracting text from the uploaded document.", {
        engine: this.textExtractor.engineName,
        contentType: record.document.contentType,
      });
      const extractedText = await this.textExtractor.extractText(document, record.document.contentType);
      logger.info("Document extraction finished", {
        applicationId: job.applicationId,
        engine: this.textExtractor.engineName,
        extractedCharacters: extractedText.length,
      });
      await this.audit(job, attempt, currentStep,
        "COMPLETED",
        extractedText.trim() === "B=" ? "Text extraction returned output; the unusable marker is rejected by validation." : "Text extraction completed.",
        { engine: this.textExtractor.engineName, characterCount: extractedText.length });
      logger.info("Verification document extracted", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        contentType: record.document.contentType,
        documentBytes: document.length,
        extractedCharacterCount: extractedText.length,
      });
      if (extractedText.trim() === "B=") {
        logger.warn("OCR returned only B=; stopping before AI review", {
          applicationId: job.applicationId,
        });
        throw new ConflictError(ERROR_MESSAGES.OCR_OUTPUT_UNUSABLE);
      }

      const submitted = {
        businessName: record.application.businessName,
        registrationNumber: record.application.registrationNumber,
        registrationExpiry: record.application.registrationExpiry,
        ownerName: record.application.ownerName,
        contactEmail: record.application.contactEmail,
      };
      logger.info("Starting AI advisory review", { applicationId: job.applicationId });
      currentStep = "AI_REVIEW";
      await this.audit(job, attempt, currentStep, "STARTED", "Sending extracted text and submitted fields for advisory review.", {
        model: this.aiReview.modelName,
        extractedCharacterCount: extractedText.length,
      });
      const aiResponse = await this.aiReview.review({
        submitted,
        extractedText,
      });
      if (aiResponse.mode === "UNAVAILABLE" || !aiResponse.extractedFields) {
        await this.audit(job, attempt, currentStep, "FAILED", "AI review did not return extracted fields.", {
          mode: aiResponse.mode,
        });
        throw new ConflictError(ERROR_MESSAGES.AI_REVIEW_RESULT_INCOMPLETE);
      }
      const extractedFields = aiResponse.extractedFields;
      await this.audit(job, attempt, currentStep, "COMPLETED", "AI advisory response received with extracted field values.", {
        mode: aiResponse.mode,
        recommendation: aiResponse.recommendation,
        documentType: aiResponse.documentType,
        populatedFieldCount: Object.values(extractedFields).filter((value) => Boolean(value?.trim())).length,
      });
      // Gemini provides the extracted values. Compare those values with the
      // submitted form data so the review and table cannot disagree because
      // Gemini returned two different copies of the same extracted value.
      currentStep = "FIELD_COMPARISON";
      await this.audit(job, attempt, currentStep, "STARTED", "Comparing submitted values with the values returned by AI.");
      const comparisons = compareBusinessFields(submitted, extractedFields);
      const aiFindings = alignFindings(aiResponse, extractedFields, comparisons);
      await this.audit(job, attempt, currentStep, "COMPLETED", "Field comparison completed.", {
        rowCount: comparisons.length,
        matchCount: comparisons.filter((item) => item.result === COMPARISON_RESULT.MATCH).length,
        mismatchCount: comparisons.filter((item) => item.result === COMPARISON_RESULT.MISMATCH).length,
        missingCount: comparisons.filter((item) => item.result === COMPARISON_RESULT.MISSING).length,
      });
      logger.info("AI advisory review finished", {
        applicationId: job.applicationId,
        mode: aiFindings.mode,
        recommendation: aiFindings.recommendation,
        comparisonRows: comparisons.length,
      });

      currentStep = "REVIEW_SAVE";
      await this.audit(job, attempt, currentStep, "STARTED", "Saving AI findings and comparison rows.");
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
      logger.info("Verification result saved", { applicationId: job.applicationId });
    } catch (error) {
      await this.audit(job, attempt, currentStep, "FAILED", "Verification step failed.", {
        errorCode: error instanceof ConflictError && error.message === ERROR_MESSAGES.OCR_OUTPUT_UNUSABLE
          ? "OCR_OUTPUT_UNUSABLE"
          : error instanceof ConflictError && error.message === ERROR_MESSAGES.AI_REVIEW_RESULT_INCOMPLETE
            ? "AI_REVIEW_RESULT_INCOMPLETE"
            : "VERIFICATION_PROCESSING_FAILED",
      });
      logger.error("Verification processing failed", {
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
        isUnusableOcrOutput
          ? "OCR_OUTPUT_UNUSABLE"
          : error instanceof ConflictError && error.message === ERROR_MESSAGES.AI_REVIEW_RESULT_INCOMPLETE
            ? "AI_REVIEW_RESULT_INCOMPLETE"
            : "VERIFICATION_PROCESSING_FAILED",
        env.kyb.maxAttempts,
        retryAt,
      );
    }
  }

  private async audit(
    job: VerificationJobPayload,
    attempt: number,
    step: AiReviewAuditStep,
    outcome: "STARTED" | "COMPLETED" | "FAILED" | "SKIPPED" | "RETRY_SCHEDULED",
    message: string,
    details?: Record<string, string | number | boolean | null>,
  ): Promise<void> {
    try {
      await this.repository.recordAiReviewAuditEvent({
        applicationId: job.applicationId,
        jobId: job.jobId,
        attempt,
        step,
        outcome,
        message,
        details,
      });
    } catch (error) {
      logger.error("Could not persist AI review audit event", {
        applicationId: job.applicationId,
        jobId: job.jobId,
        step,
        outcome,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private retryTime(attempt: number): Date {
    const backoffMs = Math.min(30_000 * 2 ** Math.max(0, attempt - 1), 5 * 60_000);
    const jitterMs = Math.floor(Math.random() * Math.min(backoffMs / 2, 30_000));
    return new Date(Date.now() + backoffMs + jitterMs);
  }
}

function alignFindings(
  response: AiReviewFindings,
  extractedFields: ExtractedBusinessFields,
  comparisons: FieldComparison[],
): AiReviewFindings {
  const fieldNames = Object.keys(extractedFields) as Array<keyof ExtractedBusinessFields>;
  const missingFields = fieldNames.filter((field) => {
    const value = extractedFields[field];
    return value === null || value.trim() === "";
  });
  for (const comparison of comparisons) {
    if (comparison.result === COMPARISON_RESULT.MISSING && !missingFields.includes(comparison.field)) {
      missingFields.push(comparison.field);
    }
  }
  const aiInconsistencies = new Map(
    response.inconsistencies.map((item) => [item.field, item.explanation]),
  );
  const inconsistencies = comparisons
    .filter((comparison) => comparison.result === COMPARISON_RESULT.MISMATCH)
    .map((comparison) => ({
      field: comparison.field,
      explanation: aiInconsistencies.get(comparison.field)
        ?? "The submitted value differs from the value extracted from the document.",
    }));
  const comparisonNeedsAttention = comparisons.some(
    (comparison) => comparison.result !== COMPARISON_RESULT.MATCH,
  );
  const findings: AiReviewFindings = {
    documentType: response.documentType,
    expectedDocument: response.expectedDocument,
    missingFields,
    inconsistencies,
    suspiciousSignals: response.suspiciousSignals,
    summary: comparisonNeedsAttention && response.recommendation === "CLEAR"
      ? `${response.summary} The AI comparison found missing or different submitted values.`
      : response.summary,
    recommendation: comparisonNeedsAttention
      || response.suspiciousSignals.length > 0
      || response.recommendation === "NEEDS_ATTENTION"
      ? "NEEDS_ATTENTION"
      : "CLEAR",
    authenticityDisclaimer: response.authenticityDisclaimer,
    mode: response.mode,
  };
  return findings;
}
