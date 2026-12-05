import { injectable } from "inversify";
import type { IAiBusinessReviewService } from "../../applications/interface/services/IAiBusinessReviewService.js";
import type {
  AiReviewFindings,
  BusinessDetails,
  ExtractedBusinessFields,
  FieldComparison,
} from "../../domain/types/application.types.js";
import { COMPARISON_RESULT } from "../../domain/types/application.types.js";
import { env } from "../config/env.js";
import { logger } from "../../shared/utils/logger.js";
import { aiReviewFindingsSchema } from "../../shared/validators/kyb/kybSchemas.js";
import {
  AUTHENTICITY_DISCLAIMER,
  GEMINI_FINDING_MESSAGES,
  GEMINI_RESPONSE_SCHEMA,
  GEMINI_REVIEW_PROMPT_INSTRUCTIONS,
} from "./geminiBusinessReviewConstants.js";

@injectable()
export class GeminiBusinessReviewService implements IAiBusinessReviewService {
  readonly modelName = env.gemini.model;

  async review(input: {
    submitted: BusinessDetails;
    extracted: ExtractedBusinessFields;
    comparisons: FieldComparison[];
    extractedText: string;
  }): Promise<AiReviewFindings> {
    if (env.gemini.mockMode) return this.mockFindings(input.comparisons);
    if (!env.gemini.apiKey || env.gemini.apiKey.startsWith("replace-with-")) {
      return this.unavailableFindings();
    }

    try {
      const endpoint = new URL(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.gemini.model)}:generateContent`,
      );
      endpoint.searchParams.set("key", env.gemini.apiKey);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(45_000),
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: this.buildPrompt(
                input.submitted,
                input.extracted,
                input.comparisons,
                input.extractedText.slice(0, 80_000),
              ),
            }],
          }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });
      if (!response.ok) {
        logger.error("Gemini request failed", {
          statusCode: response.status,
          statusText: response.statusText,
        });
        return this.unavailableFindings();
      }
      const responseBody: unknown = await response.json();
      const candidateText = this.readCandidateText(responseBody);
      if (!candidateText) {
        logger.error("Gemini response contained no candidate text");
        return this.unavailableFindings();
      }
      const parsedJson: unknown = JSON.parse(candidateText);
      const findings = aiReviewFindingsSchema.parse({
        ...parsedJson as Record<string, unknown>,
        authenticityDisclaimer: AUTHENTICITY_DISCLAIMER,
        mode: "LIVE",
      });
      return findings;
    } catch (error) {
      const errorType = error instanceof Error ? error.name : "Unknown error";
      logger.error("Gemini review failed", { errorType });
      return this.unavailableFindings();
    }
  }

  private buildPrompt(
    submitted: BusinessDetails,
    extracted: ExtractedBusinessFields,
    comparisons: FieldComparison[],
    extractedText: string,
  ): string {
    return [
      ...GEMINI_REVIEW_PROMPT_INSTRUCTIONS,
      JSON.stringify({ submitted, extracted, comparisons, extractedText }),
    ].join("\n\n");
  }

  private readCandidateText(value: unknown): string | null {
    if (typeof value !== "object" || value === null || !("candidates" in value)) return null;
    const candidates = value.candidates;
    if (!Array.isArray(candidates) || candidates.length === 0) return null;
    const first = candidates[0];
    if (typeof first !== "object" || first === null || !("content" in first)) return null;
    const content = first.content;
    if (typeof content !== "object" || content === null || !("parts" in content)) return null;
    const parts = content.parts;
    if (!Array.isArray(parts)) return null;
    const textPart = parts.find(
      (part): part is { text: string } =>
        typeof part === "object" && part !== null && "text" in part && typeof part.text === "string",
    );
    return textPart?.text ?? null;
  }

  private mockFindings(comparisons: FieldComparison[]): AiReviewFindings {
    const mismatches = comparisons.filter((comparison) => comparison.result !== COMPARISON_RESULT.MATCH);
    return {
      documentType: GEMINI_FINDING_MESSAGES.MOCK_DOCUMENT_TYPE,
      expectedDocument: true,
      missingFields: comparisons
        .filter((comparison) => comparison.result === COMPARISON_RESULT.MISSING)
        .map((comparison) => comparison.field),
      inconsistencies: mismatches.map((comparison) => ({
        field: comparison.field,
        explanation: comparison.result === COMPARISON_RESULT.MISSING
          ? GEMINI_FINDING_MESSAGES.OCR_VALUE_MISSING
          : GEMINI_FINDING_MESSAGES.FIELD_VALUE_DIFFERS,
      })),
      suspiciousSignals: [],
      summary: mismatches.length === 0
        ? GEMINI_FINDING_MESSAGES.MOCK_CLEAR_SUMMARY
        : GEMINI_FINDING_MESSAGES.MOCK_ATTENTION_SUMMARY,
      recommendation: mismatches.length === 0 ? "CLEAR" : "NEEDS_ATTENTION",
      authenticityDisclaimer: AUTHENTICITY_DISCLAIMER,
      mode: "MOCK",
    };
  }

  private unavailableFindings(): AiReviewFindings {
    return {
      documentType: GEMINI_FINDING_MESSAGES.UNAVAILABLE_DOCUMENT_TYPE,
      expectedDocument: false,
      missingFields: [],
      inconsistencies: [],
      suspiciousSignals: [],
      summary: GEMINI_FINDING_MESSAGES.UNAVAILABLE_SUMMARY,
      recommendation: "NEEDS_ATTENTION",
      authenticityDisclaimer: AUTHENTICITY_DISCLAIMER,
      mode: "UNAVAILABLE",
    };
  }
}
