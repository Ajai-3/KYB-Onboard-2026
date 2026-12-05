import type { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import type { IAdminBusinessReviewUseCase } from "../../../applications/interface/usecase/kyb/IAdminBusinessReviewUseCase.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { HttpStatus } from "../../../shared/constants/HttpStatus.js";
import { validateWithZod } from "../../../shared/utils/zodValidator.js";
import {
  applicationIdSchema,
  decisionSchema,
  reviewQueueQuerySchema,
} from "../../../shared/validators/kyb/kybSchemas.js";
import { sendResponse } from "../../../shared/utils/apiResponse.js";
import type { IAdminBusinessReviewController } from "../../interface/kyb/IAdminBusinessReviewController.js";

@injectable()
export class AdminBusinessReviewController implements IAdminBusinessReviewController {
  constructor(
    @inject(TYPES.IAdminBusinessReviewUseCase)
    private readonly review: IAdminBusinessReviewUseCase,
  ) {}

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = validateWithZod(reviewQueueQuerySchema, req.query);
      const result = await this.review.list(query);
      sendResponse(res, HttpStatus.OK, "Review applications retrieved", { ...result });
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const application = await this.review.get(applicationId);
      sendResponse(res, HttpStatus.OK, "Application retrieved", { application });
    } catch (error) {
      next(error);
    }
  };

  decide = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      const { outcome, reason } = validateWithZod(decisionSchema, req.body);
      const application = await this.review.decide(applicationId, this.requireUserId(req), outcome, reason);
      sendResponse(res, HttpStatus.OK, "Decision saved", { application });
    } catch (error) {
      next(error);
    }
  };

  retry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { applicationId } = validateWithZod(applicationIdSchema, {
        applicationId: req.params.applicationId,
      });
      await this.review.retry(applicationId, this.requireUserId(req));
      sendResponse(res, HttpStatus.ACCEPTED, "Verification retry queued", {});
    } catch (error) {
      next(error);
    }
  };

  private requireUserId(req: Request): number {
    if (!req.user) throw new UnauthorizedError("Unauthorized access");
    return req.user.userId;
  }
}
