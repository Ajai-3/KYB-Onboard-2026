import { z } from "zod";

export const verifySchema = z.object({
  token: z.string().trim().min(1, "Verification token is required"),
});
