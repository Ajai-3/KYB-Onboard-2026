import type { RequestHandler } from "express";
import { ForbiddenError } from "../../domain/error/ForbiddenError.js";
import { UnauthorizedError } from "../../domain/error/UnauthorizedError.js";
import { STATUS, type UserRole } from "../../domain/types/user.types.js";
import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { verifyAccessToken } from "../../shared/utils/tokenHelper.js";

export function authMiddleware(...allowedRoles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    }

    try {
      req.user = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    }

    if (req.user.status !== STATUS.ACTIVE) {
      const message = req.user.status === STATUS.BLOCKED
        ? ERROR_MESSAGES.ACCOUNT_BLOCKED
        : ERROR_MESSAGES.ACCOUNT_PENDING;
      throw new ForbiddenError(message);
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError(ERROR_MESSAGES.FORBIDDEN);
    }

    next();
  };
}
