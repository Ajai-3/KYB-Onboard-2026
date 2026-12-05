import { BUSINESS_VALIDATION_MESSAGES } from "./validationMessages";
import { z } from "zod";

const companyNamePattern = /^[\p{L}\p{M}\s&'().,-]+$/u;
const personNamePattern = /^[\p{L}\p{M}\s'.-]+$/u;
const registrationNumberPattern = /^[A-Z0-9]{21}$/;

export const businessApplicationSchema = z.object({
  businessName: z.string().trim().min(1, BUSINESS_VALIDATION_MESSAGES.BUSINESS_NAME_REQUIRED).max(200, BUSINESS_VALIDATION_MESSAGES.BUSINESS_NAME_MAXIMUM).regex(companyNamePattern, BUSINESS_VALIDATION_MESSAGES.BUSINESS_NAME_FORMAT),
  registrationNumber: z.string().trim().toUpperCase().regex(registrationNumberPattern, "Enter a 21-character registration number using letters and numbers."),
  registrationExpiry: z.string().min(1, "Choose the registration expiry date.").refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), "Enter a valid expiry date."),
  ownerName: z.string().trim().min(1, "Enter the owner or director name.").max(160, "Name must be 160 characters or fewer.").regex(personNamePattern, "Use letters and standard punctuation only; numbers are not allowed in a person’s name."),
  contactEmail: z.string().trim().email("Enter a valid business contact email.").max(254, "Email must be 254 characters or fewer."),
});

export type BusinessApplicationFormValues = z.infer<typeof businessApplicationSchema>;

export function validateRegistrationDocument(file: File): string | null {
  if (file.size <= 0) return "The selected file is empty.";
  if (file.size > 5_000_000) return "The file must be 5 MB or smaller.";
  const name = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" && name.endsWith(".pdf");
  const isJpeg = file.type === "image/jpeg" && (name.endsWith(".jpg") || name.endsWith(".jpeg"));
  return isPdf || isJpeg ? null : "Choose a PDF or JPG/JPEG file.";
}
