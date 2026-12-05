import type { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";
import { BadRequestError } from "../../../domain/error/BadRequestError.js";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import type { IBusinessApplicationUseCase } from "../../../applications/interface/usecase/kyb/IBusinessApplicationUseCase.js";
import type { IIssueApplicationUploadUseCase } from "../../../applications/interface/usecase/kyb/IIssueApplicationUploadUseCase.js";
import type { ICompleteApplicationUploadUseCase } from "../../../applications/interface/usecase/kyb/ICompleteApplicationUploadUseCase.js";
import type { ISubmitBusinessApplicationUseCase } from "../../../applications/interface/usecase/kyb/ISubmitBusinessApplicationUseCase.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { HttpStatus } from "../../../shared/constants/HttpStatus.js";
import { validateWithZod } from "../../../shared/utils/zodValidator.js";
import {
  applicationIdSchema,
  businessDetailsSchema,
  uploadRequestSchema,
} from "../../../shared/validators/kyb/kybSchemas.js";
import { sendResponse } from "../../../shared/utils/apiResponse.js";
import type { IBusinessApplicationController } from "../../interface/kyb/IBusinessApplicationController.js";

@injectable()
export class BusinessApplicationController implements IBusinessApplicationController {
  constructor(
    @inject(TYPES.IBusinessApplicationUseCase)
    private readonly applications: IBusinessApplicationUseCase,
    @inject(TYPES.IIssueApplicationUploadUseCase)
    private readonly issueUpload: IIssueApplicationUploadUseCase,
    @inject(TYPES.ICompleteApplicationUploadUseCase)
    private readonly completeUploadUseCase: ICompleteApplicationUploadUseCase,
    @inject(TYPES.ISubmitBusinessApplicationUseCase)
    private readonly submitApplication: ISubmitBusinessApplicationUseCase,
  ) {}

  createDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateWithZod(businessDetailsSchema, req.body);
      const result = await this.applications.createDraft(this.requireUserId(req), input);
      sendResponse(res, HttpStatus.CREATED, "Draft created", { application: result });
    } catch (error) {
      next(error);
    }
  };

  updateDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const input = validateWithZod(businessDetailsSchema, req.body);
      const result = await this.applications.updateDraft(applicationId, this.requireUserId(req), input);
      sendResponse(res, HttpStatus.OK, "Draft updated", { application: result });
    } catch (error) {
      next(error);
    }
  };

  listOwned = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const applications = await this.applications.listOwned(this.requireUserId(req));
      sendResponse(res, HttpStatus.OK, "Applications retrieved", { applications });
    } catch (error) {
      next(error);
    }
  };

  getOwned = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.applications.getOwned(applicationId, this.requireUserId(req));
      sendResponse(res, HttpStatus.OK, "Application retrieved", { application });
    } catch (error) {
      next(error);
    }
  };

  issueUploadUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const input = validateWithZod(uploadRequestSchema, req.body);
      const upload = await this.issueUpload.execute(applicationId, this.requireUserId(req), input);
      sendResponse(res, HttpStatus.OK, "Upload authorized", { upload });
    } catch (error) {
      next(error);
    }
  };

  completeUpload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      if (typeof req.body?.documentId !== "string") {
        throw new BadRequestError("Document upload reference is required");
      }
      const documentId = validateWithZod(applicationIdSchema, {
        applicationId: req.body.documentId,
      }).applicationId;
      await this.completeUploadUseCase.execute(applicationId, this.requireUserId(req), documentId);
      sendResponse(res, HttpStatus.OK, "Document upload verified", {});
    } catch (error) {
      next(error);
    }
  };

  submit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.submitApplication.execute(applicationId, this.requireUserId(req));
      sendResponse(res, HttpStatus.ACCEPTED, "Application submitted", { application });
    } catch (error) {
      next(error);
    }
  };

  private requireUserId(req: Request): number {
    if (!req.user) throw new UnauthorizedError("Unauthorized access");
    return req.user.userId;
  }
}
