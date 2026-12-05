import { z } from "zod";
import { ValidationError } from "../../domain/error/ValidationError.js";
import ERROR_MESSAGES from "../constants/errorMessages.js";

export function validateWithZod<T extends z.ZodType>(
  schema: T,
  data: unknown,
): z.output<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const validationErrors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    throw new ValidationError(
      ERROR_MESSAGES.VALIDATION_FAILED,
      validationErrors,
    );
  }

  return result.data;
}
