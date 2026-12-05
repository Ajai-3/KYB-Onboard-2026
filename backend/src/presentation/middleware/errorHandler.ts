import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../domain/error/AppError.js";
import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { sendResponse } from "../../shared/utils/apiResponse.js";
import { logger } from "../../shared/utils/logger.js";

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

  logger.error("Unhandled request error", {
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });
  sendResponse(
    res,
    HttpStatus.INTERNAL_SERVER_ERROR,
    ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    {},
  );
}
