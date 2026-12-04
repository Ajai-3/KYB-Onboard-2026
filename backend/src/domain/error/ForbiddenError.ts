import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { AppError } from "./AppError.js";

export class ForbiddenError extends AppError {
  constructor(message: string, data: Record<string, unknown> = {}) {
    super(message, HttpStatus.FORBIDDEN, data);
  }
}
