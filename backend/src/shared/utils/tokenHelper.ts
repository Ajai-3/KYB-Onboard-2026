import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../infrastructure/config/env.js";
import type { AuthPayload } from "../../domain/types/user.types.js";

export interface VerifyTokenPayload {
  userId: number;
  email: string;
  purpose: "verify";
}

export function generateAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwt.access.secret, {
    expiresIn: env.jwt.access.expiresIn as SignOptions["expiresIn"],
  });
}

export function generateRefreshToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwt.refresh.secret, {
    expiresIn: env.jwt.refresh.expiresIn as SignOptions["expiresIn"],
  });
}

export function generateVerifyToken(userId: number, email: string): string {
  const payload: VerifyTokenPayload = { userId, email, purpose: "verify" };
  return jwt.sign(payload, env.jwt.verify.secret, {
    expiresIn: env.jwt.verify.expiresIn as SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): AuthPayload {
  return jwt.verify(token, env.jwt.access.secret) as AuthPayload;
}

export function verifyRefreshToken(token: string): AuthPayload {
  return jwt.verify(token, env.jwt.refresh.secret) as AuthPayload;
}

export function verifyAccountToken(token: string): VerifyTokenPayload {
  return jwt.verify(token, env.jwt.verify.secret) as VerifyTokenPayload;
}
