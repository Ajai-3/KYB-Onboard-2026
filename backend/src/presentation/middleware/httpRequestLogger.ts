import type { RequestHandler } from "express";
import { logger } from "../../shared/utils/logger.js";

export const httpRequestLogger: RequestHandler = (req, res, next) => {
  logger.debug("HTTP request received", { method: req.method, path: req.path });
  res.on("finish", () => {
    logger.info("HTTP request completed", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
    });
  });
  next();
};
