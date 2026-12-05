import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { GeminiBusinessReviewService } from "./GeminiBusinessReviewService.js";
import { env } from "../config/env.js";
import type { BusinessDetails, ExtractedBusinessFields, FieldComparison } from "../../domain/types/application.types.js";

const submitted: BusinessDetails = {
  businessName: "Northwind Traders",
  registrationNumber: "U12345678901234567890",
  registrationExpiry: "2028-05-31",
  ownerName: "Avery Stone",
  contactEmail: "avery@northwind.example",
};
const extracted: ExtractedBusinessFields = {
  businessName: "Northwind Traders",
  registrationNumber: "U12345678901234567890",
  registrationExpiry: "2028-05-31",
  ownerName: "Avery Stone",
  contactEmail: "avery@northwind.example",
  registeredAddress: null,
  incorporationDate: null,
};
const comparisons: FieldComparison[] = [
  { field: "businessName", result: "MATCH", submittedValue: submitted.businessName, extractedValue: extracted.businessName },
];

function withLiveGeminiConfig() {
  const config = env.gemini as unknown as { apiKey: string; model: string; mockMode: boolean };
  const original = { ...config };
  Object.assign(config, { apiKey: "unit-test-api-key", model: "gemini-test-model", mockMode: false });
  return () => Object.assign(config, original);
}

function geminiResponse(payload: unknown): Response {
  return new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
  }), { status: 200, headers: { "Content-Type": "application/json" } });
}

test("Gemini adapter sends review context and parses a valid structured response", async (t) => {
  const restore = withLiveGeminiConfig();
  t.after(restore);
  let requestBody: Record<string, unknown> | undefined;
  mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    assert.match(String(input), /gemini-test-model:generateContent/);
    assert.match(String(input), /key=unit-test-api-key/);
    requestBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return geminiResponse({
      documentType: "Business registration certificate",
      expectedDocument: true,
      missingFields: [],
      inconsistencies: [],
      suspiciousSignals: [],
      summary: "The document appears consistent with the submitted business details.",
      recommendation: "CLEAR",
    });
  });

  const service = new GeminiBusinessReviewService();
  const findings = await service.review({ submitted, extracted, comparisons, extractedText: "Registration certificate text" });

  assert.equal(findings.mode, "LIVE");
  assert.equal(findings.documentType, "Business registration certificate");
  assert.equal(findings.recommendation, "CLEAR");
  assert.match(findings.authenticityDisclaimer, /cannot establish/);
  const contents = requestBody?.contents as Array<{ parts: Array<{ text: string }> }>;
  assert.match(contents[0].parts[0].text, /Northwind Traders/);
  assert.match(contents[0].parts[0].text, /Registration certificate text/);
  assert.deepEqual(requestBody?.generationConfig && (requestBody.generationConfig as { responseMimeType: string }).responseMimeType, "application/json");
});

test("Gemini adapter returns unavailable when the API responds with an error", async (t) => {
  const restore = withLiveGeminiConfig();
  t.after(restore);
  mock.method(globalThis, "fetch", async () => new Response("", { status: 503, statusText: "Service Unavailable" }));

  const findings = await new GeminiBusinessReviewService().review({ submitted, extracted, comparisons, extractedText: "private document text" });

  assert.equal(findings.mode, "UNAVAILABLE");
  assert.equal(findings.recommendation, "NEEDS_ATTENTION");
  assert.match(findings.summary, /unavailable/i);
});

test("Gemini adapter returns unavailable for malformed structured output", async (t) => {
  const restore = withLiveGeminiConfig();
  t.after(restore);
  mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: "not-json" }] } }],
  }), { status: 200 }));

  const findings = await new GeminiBusinessReviewService().review({ submitted, extracted, comparisons, extractedText: "document text" });

  assert.equal(findings.mode, "UNAVAILABLE");
  assert.equal(findings.expectedDocument, false);
});
