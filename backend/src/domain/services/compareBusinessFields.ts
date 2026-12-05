import {
  COMPARISON_RESULT,
  type BusinessDetails,
  type ExtractedBusinessFields,
  type FieldComparison,
} from "../types/application.types.js";

function normalizeText(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleUpperCase("en-US");
}

function normalizeRegistrationNumber(value: string): string {
  return normalizeText(value).replace(/[\s-]/g, "");
}

function normalizeDate(value: string): string {
  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
  if (isoDate) return isoDate;
  const dayFirst = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(value.trim());
  if (!dayFirst) return normalizeText(value);
  const [, day, month, year] = dayFirst;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

const comparators: Record<keyof BusinessDetails, (value: string) => string> = {
  businessName: normalizeText,
  registrationNumber: normalizeRegistrationNumber,
  registrationExpiry: normalizeDate,
  ownerName: normalizeText,
  contactEmail: (value) => value.trim().toLocaleLowerCase("en-US"),
};

export function compareBusinessFields(
  submitted: BusinessDetails,
  extracted: ExtractedBusinessFields,
): FieldComparison[] {
  const fields: Array<keyof BusinessDetails> = [
    "businessName",
    "registrationNumber",
    "registrationExpiry",
    "ownerName",
    "contactEmail",
  ];

  return fields.map((field) => {
    const extractedValue = extracted[field];
    const result = extractedValue === null || extractedValue.trim() === ""
      ? COMPARISON_RESULT.MISSING
      : comparators[field](submitted[field]) === comparators[field](extractedValue)
        ? COMPARISON_RESULT.MATCH
        : COMPARISON_RESULT.MISMATCH;
    return {
      field,
      result,
      submittedValue: submitted[field],
      extractedValue,
    };
  });
}
