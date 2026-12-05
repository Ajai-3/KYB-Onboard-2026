import type { RequestHandler } from "express";

export interface IBusinessApplicationController {
  createDraft: RequestHandler;
  updateDraft: RequestHandler;
  listOwned: RequestHandler;
  getOwned: RequestHandler;
  issueUploadUrl: RequestHandler;
  completeUpload: RequestHandler;
  submit: RequestHandler;
}
