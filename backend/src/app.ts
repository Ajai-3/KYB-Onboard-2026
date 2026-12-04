import cookieParser from "cookie-parser";
import express from "express";
import { errorHandler } from "./presentation/middleware/errorHandler.js";
import authRouter from "./presentation/router/auth.routes.js";
import { HttpStatus } from "./shared/constants/HttpStatus.js";
import { sendResponse } from "./shared/utils/apiResponse.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  sendResponse(res, HttpStatus.OK, "Server is healthy", { status: "ok" });
});

app.use("/api/v1/user/auth", authRouter);

app.use(errorHandler);

export default app;