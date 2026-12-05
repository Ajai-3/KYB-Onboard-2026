import type { ExtractedBusinessFields } from "../../domain/types/application.types.js";

function valueAfterLabel(text: string, labels: readonly string[]): string | null {
  const label = labels.join("|");
  const match = new RegExp(`(?:${label})\\s*(?:number|no\\.?|#)?\\s*[:\\-]\\s*(.{2,180})`, "i").exec(text);
  return match?.[1]?.trim().replace(/\s+/g, " ") ?? null;
}

function normalizeDateCandidate(value: string | null): string | null {
  if (!value) return null;
  const match = /(\d{1,4})[./\-\s](\d{1,2})[./\-\s](\d{1,4})/.exec(value);
  if (!match) return null;
  const [, first, second, third] = match;
  const year = first.length === 4 ? first : third;
  const day = first.length === 4 ? third : first;
  const month = second;
  if (Number(day) < 1 || Number(day) > 31 || Number(month) < 1 || Number(month) > 12) return null;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function extractBusinessFields(text: string): ExtractedBusinessFields {
  const registrationNumber =
    valueAfterLabel(text, ["registration", "company registration", "corporate identity"]) ??
    text.match(/\b[A-Z]{1,4}[0-9][A-Z0-9/-]{5,28}\b/i)?.[0] ??
    null;
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;

  return {
    businessName: valueAfterLabel(text, ["business name", "company name", "entity name"]),
    registrationNumber,
    registrationExpiry: normalizeDateCandidate(
      valueAfterLabel(text, ["registration expiry", "expiry date", "valid until", "valid through"]),
    ),
    ownerName: valueAfterLabel(text, ["owner name", "director name", "proprietor", "owner"]),
    contactEmail: email,
    registeredAddress: valueAfterLabel(text, ["registered address", "registered office", "business address"]),
    incorporationDate: normalizeDateCandidate(
      valueAfterLabel(text, ["incorporation date", "date of incorporation", "registration date"]),
    ),
  };
}
