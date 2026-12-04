import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { AppError } from "./AppError.js";

export class BadRequestError extends AppError {
  constructor(message: string, data: Record<string, unknown> = {}) {
    super(message, HttpStatus.BAD_REQUEST, data);
  }
}
