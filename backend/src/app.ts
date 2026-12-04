import express from "express";
import cookieParser from "cookie-parser";
import { sendResponse } from "./shared/utils/apiResponse.js";
import authRouter from "./presentation/router/auth.routes.js";
import { HttpStatus } from "./shared/constants/HttpStatus.js";
import { errorHandler } from "./presentation/middleware/errorHandler.js";
import { corsMiddleware } from "./presentation/middleware/corsMiddleware.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  sendResponse(res, HttpStatus.OK, "Server is healthy", { status: "ok" });
});

app.use("/api/v1/auth", authRouter);

app.use(errorHandler);

export default app;
