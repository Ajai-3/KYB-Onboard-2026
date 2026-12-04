import type { RequestHandler } from "express";
import { env } from "../../infrastructure/config/env.js";
import { HttpStatus } from "../../shared/constants/HttpStatus.js";

const allowedMethods = "GET,POST,PATCH,PUT,DELETE,OPTIONS";
const allowedHeaders = "Authorization,Content-Type";

export const corsMiddleware: RequestHandler = (req, res, next) => {
  const origin = req.headers.origin;

  if (origin === env.frontendUrl) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", allowedMethods);
    res.setHeader("Access-Control-Allow-Headers", allowedHeaders);
    res.setHeader("Vary", "Origin");
  }

  if (req.method === "OPTIONS") {
    res.sendStatus(HttpStatus.NO_CONTENT);
    return;
  }

  next();
};
