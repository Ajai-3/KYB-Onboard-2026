import VALIDATION_MESSAGES from "../../constants/validationMessages.js";
import { z } from "zod";
import {
  APPLICATION_STATUS,
  COMPARISON_RESULT,
  DECISION_OUTCOME,
} from "../../../domain/types/application.types.js";

const normalizedText = (max: number) =>
  z.string().trim().min(1).max(max);
const companyName = normalizedText(200).regex(
  /^[\p{L}\p{M}\s&'().,-]+$/u,
  VALIDATION_MESSAGES.BUSINESS_NAME_INVALID,
);
const personName = normalizedText(160).regex(
  /^[\p{L}\p{M}\s'.-]+$/u,
  VALIDATION_MESSAGES.PERSON_NAME_INVALID,
);
const registrationNumber = z.string().trim().toUpperCase().regex(
  /^[A-Z0-9]{21}$/,
  VALIDATION_MESSAGES.REGISTRATION_NUMBER_INVALID,
);

export const businessDetailsSchema = z.object({
  businessName: companyName,
  registrationNumber,
  registrationExpiry: z.iso.date(),
  ownerName: personName,
  contactEmail: z.string().trim().email().max(254).toLowerCase(),
});

export const applicationIdSchema = z.object({
  applicationId: z.uuid(),
});

export const uploadRequestSchema = z.object({
  originalFileName: z.string().trim().min(1).max(255),
  contentType: z.enum(["application/pdf", "image/jpeg"]),
  sizeBytes: z.number().int().positive().max(5_000_000),
});

export const decisionSchema = z.object({
  outcome: z.enum([DECISION_OUTCOME.APPROVED, DECISION_OUTCOME.REJECTED]),
  reason: z.string().trim().max(4000).optional().default(""),
}).refine((decision) => decision.outcome !== DECISION_OUTCOME.REJECTED || decision.reason.length > 0, {
  message: VALIDATION_MESSAGES.REJECTION_REASON_REQUIRED,
  path: ["reason"],
});

export const applicationStatusSchema = z.enum([
  APPLICATION_STATUS.DRAFT,
  APPLICATION_STATUS.SUBMITTED,
  APPLICATION_STATUS.PROCESSING,
  APPLICATION_STATUS.AI_REVIEWED,
  APPLICATION_STATUS.APPROVED,
  APPLICATION_STATUS.REJECTED,
  APPLICATION_STATUS.PROCESSING_FAILED,
]);

export const reviewQueueStatusSchema = z.enum([
  APPLICATION_STATUS.SUBMITTED,
  APPLICATION_STATUS.PROCESSING,
  APPLICATION_STATUS.AI_REVIEWED,
  APPLICATION_STATUS.APPROVED,
  APPLICATION_STATUS.REJECTED,
  APPLICATION_STATUS.PROCESSING_FAILED,
]);

export const reviewQueueQuerySchema = z.object({
  status: reviewQueueStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  search: z.string().trim().max(200).optional(),
});

export const aiReviewAuditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
});

export const ownedApplicationsQuerySchema = z.object({
  filter: z.enum(["ALL", "UNDER_REVIEW", "VERIFIED", "REJECTED", "DRAFT"]).default("ALL"),
  page: z.coerce.number().int().min(1).default(1),
  search: z.string().trim().max(200).optional(),
});

export const extractedFieldsSchema = z.object({
  businessName: z.string().nullable(),
  registrationNumber: z.string().nullable(),
  registrationExpiry: z.string().nullable(),
  ownerName: z.string().nullable(),
  contactEmail: z.string().nullable(),
});

export const fieldComparisonSchema = z.object({
  field: z.enum([
    "businessName",
    "registrationNumber",
    "registrationExpiry",
    "ownerName",
    "contactEmail",
  ]),
  result: z.enum([
    COMPARISON_RESULT.MATCH,
    COMPARISON_RESULT.MISMATCH,
    COMPARISON_RESULT.MISSING,
  ]),
  submittedValue: z.string(),
  extractedValue: z.string().nullable(),
});

export const aiReviewFindingsSchema = z.object({
  documentType: z.string(),
  expectedDocument: z.boolean(),
  missingFields: z.array(z.string()),
  inconsistencies: z.array(
    z.object({ field: z.string(), explanation: z.string() }),
  ),
  suspiciousSignals: z.array(z.string()),
  summary: z.string(),
  recommendation: z.enum(["CLEAR", "NEEDS_ATTENTION"]),
  authenticityDisclaimer: z.string(),
  mode: z.enum(["LIVE", "MOCK", "UNAVAILABLE"]),
});

export const verificationJobPayloadSchema = z.object({
  jobId: z.uuid(),
  applicationId: z.uuid(),
});

export const outboxPayloadSchema = verificationJobPayloadSchema;
