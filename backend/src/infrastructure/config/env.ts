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
  databasePoolMax: Number(process.env.DATABASE_POOL_MAX || 3),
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
  kyb: {
    maxUploadBytes: Number(process.env.KYB_MAX_UPLOAD_BYTES || 5_000_000),
    maxAttempts: Number(process.env.PROCESSING_FAILED || 4),
    outboxPollIntervalMs: Number(process.env.KYB_OUTBOX_POLL_INTERVAL_MS || 1_000),
    queuePrefetch: Number(process.env.KYB_QUEUE_PREFETCH || 1),
    adminEmail: process.env.KYB_ADMIN_EMAIL || "",
    adminPassword: process.env.KYB_ADMIN_PASSWORD || "",
    adminName: process.env.KYB_ADMIN_NAME || "KYB Administrator",
  },
  s3: {
    region: process.env.AWS_REGION || "us-east-1",
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    bucket: process.env.S3_BUCKET_NAME || "",
    endpoint: process.env.S3_ENDPOINT || "",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    uploadUrlExpiresInSeconds: Number(process.env.S3_UPLOAD_URL_EXPIRES_SECONDS || 300),
    downloadUrlExpiresInSeconds: Number(process.env.S3_DOWNLOAD_URL_EXPIRES_SECONDS || 300),
  },
  cloudAmqp: {
    url: process.env.CLOUDAMQP_URL || "",
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    mockMode: process.env.GEMINI_MOCK_MODE === "true",
  },
  ocr: {
    language: process.env.OCR_LANGUAGE || "eng",
    pdfToPpmPath: process.env.PDFTOPPM_PATH || "pdftoppm",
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
