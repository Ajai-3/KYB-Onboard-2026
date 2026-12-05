import express from "express";
import cookieParser from "cookie-parser";
import { API_ROUTES } from "./shared/constants/apiRoutes.js";
import { logger } from "./shared/utils/logger.js";
import { httpRequestLogger } from "./presentation/middleware/httpRequestLogger.js";
import { sendResponse } from "./shared/utils/apiResponse.js";
import authRouter from "./presentation/router/auth.routes.js";
import { HttpStatus } from "./shared/constants/HttpStatus.js";
import RESPONSE_MESSAGES from "./shared/constants/responseMessages.js";
import { errorHandler } from "./presentation/middleware/errorHandler.js";
import { corsMiddleware } from "./presentation/middleware/corsMiddleware.js";
import businessApplicationRouter from "./presentation/router/businessApplication.routes.js";
import adminBusinessReviewRouter from "./presentation/router/adminBusinessReview.routes.js";
import { apiRateLimit } from "./presentation/middleware/rateLimitMiddleware.js";
import { env } from "./infrastructure/config/env.js";

const app = express();


app.set("trust proxy", env.nodeEnv === "production" ? 1 : false);

app.use(httpRequestLogger);

app.use(corsMiddleware);
app.use(API_ROUTES.API_V1_BASE, apiRateLimit);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get(API_ROUTES.HEALTH, (_req, res) => {
  sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.HEALTHY, { status: "ok" });
});

app.use(API_ROUTES.AUTH_BASE, authRouter);
app.use(API_ROUTES.BUSINESS_APPLICATIONS_BASE, businessApplicationRouter);
app.use(API_ROUTES.ADMIN_APPLICATIONS_BASE, adminBusinessReviewRouter);

app.use((_req, res) => {
  sendResponse(res, HttpStatus.NOT_FOUND, RESPONSE_MESSAGES.RESOURCE_NOT_FOUND, {});
});

app.use(errorHandler);

export default app;
