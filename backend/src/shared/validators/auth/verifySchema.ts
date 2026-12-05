import VALIDATION_MESSAGES from "../../constants/validationMessages.js";
import { z } from "zod";

export const verifySchema = z.object({
  token: z.string().trim().min(1, VALIDATION_MESSAGES.VERIFICATION_TOKEN_REQUIRED),
});
