import RESPONSE_MESSAGES from "../../../shared/constants/responseMessages.js";
import { logger } from "../../../shared/utils/logger.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import type { IListAdminBusinessApplicationsUseCase } from "../../../applications/interface/usecase/kyb/IListAdminBusinessApplicationsUseCase.js";
import type { IGetAdminBusinessApplicationUseCase } from "../../../applications/interface/usecase/kyb/IGetAdminBusinessApplicationUseCase.js";
import type { IDecideAdminBusinessApplicationUseCase } from "../../../applications/interface/usecase/kyb/IDecideAdminBusinessApplicationUseCase.js";
import type { IRetryAdminBusinessApplicationVerificationUseCase } from "../../../applications/interface/usecase/kyb/IRetryAdminBusinessApplicationVerificationUseCase.js";
import type { IGetAdminAiReviewAuditUseCase } from "../../../applications/interface/usecase/kyb/IGetAdminAiReviewAuditUseCase.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { HttpStatus } from "../../../shared/constants/HttpStatus.js";
import { validateWithZod } from "../../../shared/utils/zodValidator.js";
import {
  applicationIdSchema,
  decisionSchema,
  reviewQueueQuerySchema,
  aiReviewAuditQuerySchema,
} from "../../../shared/validators/kyb/kybSchemas.js";
import { sendResponse } from "../../../shared/utils/apiResponse.js";
import type { IAdminBusinessReviewController } from "../../interface/kyb/IAdminBusinessReviewController.js";

@injectable()
export class AdminBusinessReviewController implements IAdminBusinessReviewController {
  constructor(
    @inject(TYPES.IListAdminBusinessApplicationsUseCase)
    private readonly listApplicationsUseCase: IListAdminBusinessApplicationsUseCase,
    @inject(TYPES.IGetAdminBusinessApplicationUseCase)
    private readonly getApplicationUseCase: IGetAdminBusinessApplicationUseCase,
    @inject(TYPES.IDecideAdminBusinessApplicationUseCase)
    private readonly decideApplicationUseCase: IDecideAdminBusinessApplicationUseCase,
    @inject(TYPES.IRetryAdminBusinessApplicationVerificationUseCase)
    private readonly retryVerificationUseCase: IRetryAdminBusinessApplicationVerificationUseCase,
    @inject(TYPES.IGetAdminAiReviewAuditUseCase)
    private readonly getAiReviewAuditUseCase: IGetAdminAiReviewAuditUseCase,
  ) {}

  //# ================================================================================================================
  //# LIST APPLICATIONS FOR ADMIN REVIEW
  //# ================================================================================================================
  //# GET /api/v1/admin/applications
  //# Query: { status?, page?, search? }
  //# Returns the paginated review queue and status counts for an admin.
  //# ================================================================================================================
  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = validateWithZod(reviewQueueQuerySchema, req.query);
      const result = await this.listApplicationsUseCase.execute(query);
      logger.info("Admin review queue retrieved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.REVIEW_APPLICATIONS_RETRIEVED, { ...result });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# GET APPLICATION FOR ADMIN REVIEW
  //# ================================================================================================================
  //# GET /api/v1/admin/applications/:applicationId
  //# Returns application details, document review findings, and decision history.
  //# ================================================================================================================
  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.getApplicationUseCase.execute(applicationId);
      logger.info("Admin application review retrieved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.APPLICATION_RETRIEVED, { application });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# SAVE ADMIN APPLICATION DECISION
  //# ================================================================================================================
  //# POST /api/v1/admin/applications/:applicationId/decision
  //# Request body: { outcome, reason? }
  //# Saves the admin's approval or rejection decision.
  //# ================================================================================================================
  decide = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const { outcome, reason } = validateWithZod(decisionSchema, req.body);
      const application = await this.decideApplicationUseCase.execute(applicationId, this.requireUserId(req), outcome, reason);
      logger.info("Admin decision saved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.DECISION_SAVED, { application });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# RETRY APPLICATION VERIFICATION
  //# ================================================================================================================
  //# POST /api/v1/admin/applications/:applicationId/retry
  //# Queues a new verification attempt for an eligible application.
  //# ================================================================================================================
  retry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      await this.retryVerificationUseCase.execute(applicationId, this.requireUserId(req));
      logger.info("Admin verification retry queued");
      sendResponse(res, HttpStatus.ACCEPTED, RESPONSE_MESSAGES.VERIFICATION_RETRY_QUEUED, {});
    } catch (error) {
      next(error);
    }
  };

  //# GET /api/v1/admin/applications/:applicationId/ai-audit
  //# Returns paginated, safe metadata for each verification step.
  getAudit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const { page } = validateWithZod(aiReviewAuditQuerySchema, req.query);
      const audit = await this.getAiReviewAuditUseCase.execute(applicationId, page);
      logger.info("Admin AI review audit retrieved");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.AI_REVIEW_AUDIT_RETRIEVED, { audit });
    } catch (error) {
      next(error);
    }
  };

  private requireUserId(req: Request): number {
    if (!req.user) throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    return req.user.userId;
  }
}
