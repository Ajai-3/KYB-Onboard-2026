import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../domain/error/AppError.js";
import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { sendResponse } from "../../shared/utils/apiResponse.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendResponse(res, err.statusCode, err.message, err.data);
    return;
  }

  console.error("Unhandled error:", err);
  sendResponse(
    res,
    HttpStatus.INTERNAL_SERVER_ERROR,
    ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    {},
  );
}
