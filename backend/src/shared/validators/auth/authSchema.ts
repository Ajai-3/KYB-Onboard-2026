import VALIDATION_MESSAGES from "../../constants/validationMessages.js";
import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .min(1, VALIDATION_MESSAGES.EMAIL_REQUIRED)
  .email(VALIDATION_MESSAGES.EMAIL_INVALID)
  .transform((email) => email.toLowerCase());

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, VALIDATION_MESSAGES.PASSWORD_REQUIRED)
    .min(8, VALIDATION_MESSAGES.PASSWORD_MINIMUM),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, VALIDATION_MESSAGES.NAME_REQUIRED)
    .min(2, VALIDATION_MESSAGES.NAME_MINIMUM)
    .max(80, VALIDATION_MESSAGES.NAME_MAXIMUM),
  email: emailSchema,
  password: z
    .string()
    .min(1, VALIDATION_MESSAGES.PASSWORD_REQUIRED)
    .min(8, VALIDATION_MESSAGES.PASSWORD_MINIMUM)
    .regex(/[A-Z]/, VALIDATION_MESSAGES.PASSWORD_UPPERCASE)
    .regex(/[a-z]/, VALIDATION_MESSAGES.PASSWORD_LOWERCASE)
    .regex(/[0-9]/, VALIDATION_MESSAGES.PASSWORD_NUMBER)
    .regex(/[^A-Za-z0-9]/, VALIDATION_MESSAGES.PASSWORD_SPECIAL),
});
