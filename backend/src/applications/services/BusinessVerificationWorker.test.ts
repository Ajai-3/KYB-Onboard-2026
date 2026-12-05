import assert from "node:assert/strict";
import { test } from "node:test";
import { BusinessVerificationWorker } from "./BusinessVerificationWorker.js";
import { APPLICATION_STATUS } from "../../domain/types/application.types.js";
import type { AiBusinessReviewResponse } from "../../domain/types/application.types.js";
import type { BusinessApplicationRecord, IBusinessApplicationRepository } from "../../domain/repositories/IBusinessApplicationRepository.js";
import type { IAiBusinessReviewService } from "../interface/services/IAiBusinessReviewService.js";
import type { IDocumentTextExtractor } from "../interface/services/IDocumentTextExtractor.js";
import type { IObjectStorageService } from "../interface/services/IObjectStorageService.js";
import { env } from "../../infrastructure/config/env.js";

const liveFindings: AiBusinessReviewResponse = {
  documentType: "Business registration certificate",
  expectedDocument: true,
  missingFields: [],
  inconsistencies: [],
  suspiciousSignals: [],
  summary: "The document appears consistent with the submitted details.",
  recommendation: "CLEAR",
  authenticityDisclaimer: "AI cannot prove authenticity.",
  mode: "LIVE",
  extractedFields: {
    businessName: "Northwind Traders",
    registrationNumber: "U12345678901234567890",
    registrationExpiry: "2028-05-31",
    ownerName: "Avery Stone",
    contactEmail: "avery@northwind.example",
  },
};

function createRecord(): BusinessApplicationRecord {
  return {
    application: {
      id: "app-1",
      ownerId: 8,
      status: APPLICATION_STATUS.PROCESSING,
      businessName: "Northwind Traders",
      registrationNumber: "U12345678901234567890",
      registrationExpiry: "2028-05-31",
      ownerName: "Avery Stone",
      contactEmail: "avery@northwind.example",
      revision: 1,
      submittedAt: new Date("2026-12-05T10:00:00Z"),
      createdAt: new Date("2026-12-05T10:00:00Z"),
      updatedAt: new Date("2026-12-05T10:00:00Z"),
    },
    document: {
      id: "doc-1",
      applicationId: "app-1",
      objectKey: "kyb/app-1/doc-1",
      originalFileName: "registration.pdf",
      contentType: "application/pdf",
      sizeBytes: 16,
      checksum: null,
      status: "READY",
      isCurrent: true,
      createdAt: new Date("2026-12-05T10:00:00Z"),
      verifiedAt: new Date("2026-12-05T10:00:00Z"),
    },
    documentCount: 1,
    history: [],
    review: null,
    decision: null,
    job: { status: "PROCESSING", attempts: 1, lastErrorCode: null },
  };
}

function createHarness(options: { documentError?: Error } = {}) {
  const record = createRecord();
  const calls: {
    saved?: Parameters<IBusinessApplicationRepository["saveVerificationResult"]>[0];
    failure?: { jobId: string; applicationId: string; errorCode: string; maxAttempts: number; retryAt: Date | null };
    aiInput?: Parameters<IAiBusinessReviewService["review"]>[0];
  } = {};
  const repository = {
    claimVerification: async () => 1,
    findForReview: async () => record,
    saveVerificationResult: async (input: typeof calls.saved extends infer T ? Exclude<T, undefined> : never) => { calls.saved = input; },
    failVerification: async (jobId: string, applicationId: string, errorCode: string, maxAttempts: number, retryAt: Date | null) => {
      calls.failure = { jobId, applicationId, errorCode, maxAttempts, retryAt };
    },
  } as unknown as IBusinessApplicationRepository;
  const objectStorage = {
    getObject: async () => {
      if (options.documentError) throw options.documentError;
      return Buffer.from("pdf document bytes");
    },
  } as unknown as IObjectStorageService;
  const textExtractor = {
    engineName: "test-ocr",
    extractText: async () => [
      "Company Name: Northwind Traders",
      "Registration Number: U12345678901234567890",
      "Expiry Date: 31-05-2028",
      "Director Name: Avery Stone",
      "avery@northwind.example",
    ].join("\n"),
  } as unknown as IDocumentTextExtractor;
  const aiReview = {
    modelName: "gemini-test-model",
    review: async (input: typeof calls.aiInput extends infer T ? Exclude<T, undefined> : never) => {
      calls.aiInput = input;
      return liveFindings;
    },
  } as unknown as IAiBusinessReviewService;
  return { worker: new BusinessVerificationWorker(repository, objectStorage, textExtractor, aiReview), calls };
}

test("worker compares submitted values with the AI-extracted fields", async () => {
  const { worker, calls } = createHarness();
  await worker.process({ applicationId: "app-1", jobId: "job-1" });

  assert.ok(calls.saved);
  assert.equal(calls.saved.applicationId, "app-1");
  assert.equal(calls.saved.jobId, "job-1");
  assert.equal(calls.saved.extractedFields.businessName, "Northwind Traders");
  assert.equal(calls.saved.comparisons.every((item) => item.result === "MATCH"), true);
  assert.equal(calls.saved.aiFindings.mode, "LIVE");
  assert.equal(calls.saved.ocrEngine, "test-ocr");
  assert.equal(calls.saved.geminiModel, "gemini-test-model");
  assert.match(calls.aiInput?.extractedText ?? "", /Northwind Traders/);
  assert.equal(calls.failure, undefined);
});

test("worker records storage failures for bounded retry without saving a review", async () => {
  const kyb = env.kyb as unknown as { maxAttempts: number };
  const originalMaxAttempts = kyb.maxAttempts;
  kyb.maxAttempts = 3;
  try {
    const { worker, calls } = createHarness({ documentError: new Error("object missing") });
    await worker.process({ applicationId: "app-1", jobId: "job-1" });

    assert.equal(calls.saved, undefined);
    assert.deepEqual(calls.failure && {
      jobId: calls.failure.jobId,
      applicationId: calls.failure.applicationId,
      errorCode: calls.failure.errorCode,
      maxAttempts: calls.failure.maxAttempts,
    }, {
      jobId: "job-1",
      applicationId: "app-1",
      errorCode: "VERIFICATION_PROCESSING_FAILED",
      maxAttempts: 3,
    });
    assert.ok(calls.failure?.retryAt instanceof Date);
  } finally {
    kyb.maxAttempts = originalMaxAttempts;
  }
});
