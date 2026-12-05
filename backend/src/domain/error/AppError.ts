import { HttpStatus } from "../../shared/constants/HttpStatus.js";

export class AppError extends Error {
  public readonly statusCode: HttpStatus;
  public readonly data: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    data: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.data = data;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
