import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { AppError } from "./AppError.js";

export class NotFoundError extends AppError {
  constructor(message: string, data: Record<string, unknown> = {}) {
    super(message, HttpStatus.NOT_FOUND, data);
  }
}
