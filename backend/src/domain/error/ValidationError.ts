import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { AppError } from "./AppError.js";

export interface ValidationIssue {
  field: string;
  message: string;
}

export class ValidationError extends AppError {
  constructor(message: string, errors: ValidationIssue[] = []) {
    super(message, HttpStatus.BAD_REQUEST, { errors });
  }
}
