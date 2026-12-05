import type { RequestHandler } from "express";

export interface IAdminBusinessReviewController {
  list: RequestHandler;
  get: RequestHandler;
  decide: RequestHandler;
  retry: RequestHandler;
  getAudit: RequestHandler;
}
