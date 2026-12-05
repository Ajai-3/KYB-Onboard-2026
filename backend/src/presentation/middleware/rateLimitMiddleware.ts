import type { RequestHandler } from "express";
import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { HttpStatus } from "../../shared/constants/HttpStatus.js";
import { sendResponse } from "../../shared/utils/apiResponse.js";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  namespace: string;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, 60_000);
cleanupTimer.unref();

export function createRateLimitMiddleware(options: RateLimitOptions): RequestHandler {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${options.namespace}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, options.maxRequests - bucket.count);
    const resetSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader("RateLimit-Limit", options.maxRequests);
    res.setHeader("RateLimit-Remaining", remaining);
    res.setHeader("RateLimit-Reset", resetSeconds);

    if (bucket.count > options.maxRequests) {
      res.setHeader("Retry-After", resetSeconds);
      sendResponse(res, HttpStatus.TOO_MANY_REQUESTS, ERROR_MESSAGES.RATE_LIMIT_EXCEEDED, {});
      return;
    }

    next();
  };
}

export const apiRateLimit = createRateLimitMiddleware({
  namespace: "api",
  windowMs: 15 * 60 * 1000,
  maxRequests: 600,
});

export const authRateLimit = createRateLimitMiddleware({
  namespace: "auth",
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
});
