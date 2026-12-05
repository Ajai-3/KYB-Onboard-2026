import type { AuthPayload } from "../domain/types/user.types.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export {};
