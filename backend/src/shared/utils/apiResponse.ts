import type { Response } from "express";

export interface ApiResponse<T extends Record<string, unknown> = Record<string, unknown>> {
  message: string;
  data: T;
}

export function sendResponse<T extends Record<string, unknown> = Record<string, unknown>>(
  res: Response,
  statusCode: number,
  message: string,
  data: T = {} as T,
): void {
  const payload: ApiResponse<T> = {
    message,
    data,
  };
  res.status(statusCode).json(payload);
}
