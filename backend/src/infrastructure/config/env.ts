import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const envPath = [
  new URL("../../../.env", import.meta.url),
  new URL("../../../../.env", import.meta.url),
].map((url) => fileURLToPath(url)).find(existsSync);

dotenv.config(envPath ? { path: envPath } : undefined);

export const env = {
  databaseUrl: process.env.DATABASE_URL!,
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  nodemailer: {
    email: process.env.NODEMAILER_EMAIL || "",
    password: process.env.NODEMAILER_PASSWORD || "",
  },
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 587),
  },
  jwt: {
    access: {
      secret: process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-me",
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "5m",
    },
    refresh: {
      secret: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-me",
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
    },
    verify: {
      secret: process.env.JWT_VERIFY_SECRET || "dev-verify-secret-change-me",
      expiresIn: process.env.JWT_VERIFY_EXPIRES_IN || "10m",
    },
  },
} as const;
