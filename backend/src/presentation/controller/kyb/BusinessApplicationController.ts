import RESPONSE_MESSAGES from "../../../shared/constants/responseMessages.js";
import { logger } from "../../../shared/utils/logger.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";
import { BadRequestError } from "../../../domain/error/BadRequestError.js";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import type { ICreateBusinessApplicationDraftUseCase } from "../../../applications/interface/usecase/kyb/ICreateBusinessApplicationDraftUseCase.js";
import type { IUpdateBusinessApplicationDraftUseCase } from "../../../applications/interface/usecase/kyb/IUpdateBusinessApplicationDraftUseCase.js";
import type { IListOwnedBusinessApplicationsUseCase } from "../../../applications/interface/usecase/kyb/IListOwnedBusinessApplicationsUseCase.js";
import type { IGetOwnedBusinessApplicationUseCase } from "../../../applications/interface/usecase/kyb/IGetOwnedBusinessApplicationUseCase.js";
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
  ownedApplicationsQuerySchema,
} from "../../../shared/validators/kyb/kybSchemas.js";
import { sendResponse } from "../../../shared/utils/apiResponse.js";
import type { IBusinessApplicationController } from "../../interface/kyb/IBusinessApplicationController.js";

@injectable()
export class BusinessApplicationController implements IBusinessApplicationController {
  constructor(
    @inject(TYPES.ICreateBusinessApplicationDraftUseCase)
    private readonly createDraftUseCase: ICreateBusinessApplicationDraftUseCase,
    @inject(TYPES.IUpdateBusinessApplicationDraftUseCase)
    private readonly updateDraftUseCase: IUpdateBusinessApplicationDraftUseCase,
    @inject(TYPES.IListOwnedBusinessApplicationsUseCase)
    private readonly listOwnedUseCase: IListOwnedBusinessApplicationsUseCase,
    @inject(TYPES.IGetOwnedBusinessApplicationUseCase)
    private readonly getOwnedUseCase: IGetOwnedBusinessApplicationUseCase,
    @inject(TYPES.IIssueApplicationUploadUseCase)
    private readonly issueUpload: IIssueApplicationUploadUseCase,
    @inject(TYPES.ICompleteApplicationUploadUseCase)
    private readonly completeUploadUseCase: ICompleteApplicationUploadUseCase,
    @inject(TYPES.ISubmitBusinessApplicationUseCase)
    private readonly submitApplication: ISubmitBusinessApplicationUseCase,
  ) {}

  //# ================================================================================================================
  //# CREATE BUSINESS APPLICATION DRAFT
  //# ================================================================================================================
  //# POST /api/v1/business/applications
  //# Request body: { businessName, registrationNumber, registrationExpiry, ownerName, contactEmail }
  //# Creates a draft application for the authenticated business user.
  //# ================================================================================================================
  createDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = validateWithZod(businessDetailsSchema, req.body);
      const result = await this.createDraftUseCase.execute(this.requireUserId(req), input);
      logger.info("Business application draft created");
      sendResponse(res, HttpStatus.CREATED, RESPONSE_MESSAGES.DRAFT_CREATED, { application: result });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# UPDATE BUSINESS APPLICATION DRAFT
  //# ================================================================================================================
  //# PATCH /api/v1/business/applications/:applicationId
  //# Request body: { businessName, registrationNumber, registrationExpiry, ownerName, contactEmail }
  //# Updates the authenticated user's draft application.
  //# ================================================================================================================
  updateDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const input = validateWithZod(businessDetailsSchema, req.body);
      const result = await this.updateDraftUseCase.execute(applicationId, this.requireUserId(req), input);
      logger.info("Business application draft updated");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.DRAFT_UPDATED, { application: result });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# LIST OWNED BUSINESS APPLICATIONS
  //# ================================================================================================================
  //# GET /api/v1/business/applications
  //# Returns applications belonging to the authenticated business user.
  //# ================================================================================================================
  listOwned = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = validateWithZod(ownedApplicationsQuerySchema, req.query);
      const result = await this.listOwnedUseCase.execute({
        ownerId: this.requireUserId(req),
        ...query,
      });
      logger.info("Business applications retrieved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.APPLICATIONS_RETRIEVED, { ...result });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# GET OWNED BUSINESS APPLICATION
  //# ================================================================================================================
  //# GET /api/v1/business/applications/:applicationId
  //# Returns one application belonging to the authenticated business user.
  //# ================================================================================================================
  getOwned = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.getOwnedUseCase.execute(applicationId, this.requireUserId(req));
      logger.info("Business application retrieved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.APPLICATION_RETRIEVED, { application });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# ISSUE DOCUMENT UPLOAD URL
  //# ================================================================================================================
  //# POST /api/v1/business/applications/:applicationId/upload-url
  //# Request body: { originalFileName, contentType, sizeBytes }
  //# Creates a pending document record and returns a temporary S3 upload authorization.
  //# ================================================================================================================
  issueUploadUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const input = validateWithZod(uploadRequestSchema, req.body);
      const upload = await this.issueUpload.execute(applicationId, this.requireUserId(req), input);
      logger.info("Business document upload authorized");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.UPLOAD_AUTHORIZED, { upload });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# COMPLETE DOCUMENT UPLOAD
  //# ================================================================================================================
  //# POST /api/v1/business/applications/:applicationId/upload-complete
  //# Request body: { documentId }
  //# Verifies the uploaded object and marks the document ready for submission.
  //# ================================================================================================================
  completeUpload = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      if (typeof req.body?.documentId !== "string") {
        throw new BadRequestError(ERROR_MESSAGES.UPLOAD_REFERENCE_REQUIRED);
      }
      const documentId = validateWithZod(applicationIdSchema, {
        applicationId: req.body.documentId,
      }).applicationId;
      await this.completeUploadUseCase.execute(applicationId, this.requireUserId(req), documentId);
      logger.info("Business document upload verified");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.UPLOAD_VERIFIED, {});
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# SUBMIT BUSINESS APPLICATION
  //# ================================================================================================================
  //# POST /api/v1/business/applications/:applicationId/submit
  //# Submits the draft and queues its verification job.
  //# ================================================================================================================
  submit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.submitApplication.execute(applicationId, this.requireUserId(req));
      logger.info("Business application submitted");
      sendResponse(res, HttpStatus.ACCEPTED, RESPONSE_MESSAGES.APPLICATION_SUBMITTED, { application });
    } catch (error) {
      next(error);
    }
  };

  private requireUserId(req: Request): number {
    if (!req.user) throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    return req.user.userId;
  }
}
