import express from "express";
import cookieParser from "cookie-parser";
import { sendResponse } from "./shared/utils/apiResponse.js";
import authRouter from "./presentation/router/auth.routes.js";
import { HttpStatus } from "./shared/constants/HttpStatus.js";
import { errorHandler } from "./presentation/middleware/errorHandler.js";
import { corsMiddleware } from "./presentation/middleware/corsMiddleware.js";
import businessApplicationRouter from "./presentation/router/businessApplication.routes.js";
import adminBusinessReviewRouter from "./presentation/router/adminBusinessReview.routes.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  sendResponse(res, HttpStatus.OK, "Server is healthy", { status: "ok" });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/business/applications", businessApplicationRouter);
app.use("/api/v1/admin/applications", adminBusinessReviewRouter);

app.use((_req, res) => {
  sendResponse(res, HttpStatus.NOT_FOUND, "The requested resource was not found", {});
});

app.use(errorHandler);

export default app;
