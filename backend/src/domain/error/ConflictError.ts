import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { AppError } from "./AppError.js";

export class ConflictError extends AppError {
  constructor(message: string, data: Record<string, unknown> = {}) {
    super(message, HttpStatus.CONFLICT, data);
  }
}
