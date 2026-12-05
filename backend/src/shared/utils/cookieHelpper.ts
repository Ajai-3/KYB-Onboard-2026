import type { CookieOptions, Response } from "express";
import { env } from "../../infrastructure/config/env.js";

const isProd = env.nodeEnv === "production";

const COOKIE_BASE: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/",
};

export const setCookie = (res: Response, value: string, name: string): void => {
  res.cookie(name, value, {
    ...COOKIE_BASE,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

export const removeCookie = (res: Response, name: string): void => {
  res.clearCookie(name, {
    ...COOKIE_BASE,
  });
};
