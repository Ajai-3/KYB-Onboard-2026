import { inject, injectable } from "inversify";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { ApplicationStatus, DecisionOutcome } from "../../../domain/types/application.types.js";
import type { IAdminBusinessReviewUseCase } from "../../interface/usecase/kyb/IAdminBusinessReviewUseCase.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";

@injectable()
export class AdminBusinessReviewUseCase implements IAdminBusinessReviewUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async list(input: { status?: ApplicationStatus; page: number; search?: string }) {
    const result = await this.repository.listForReview({ ...input, pageSize: 5 });
    return {
      applications: result.applications.map((record) => toApplicationResponse(record, null, true)),
      statusCounts: result.statusCounts,
      pageInfo: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / result.pageSize)),
      },
    };
  }

  async get(applicationId: string) {
    const record = await this.repository.findForReview(applicationId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl, true);
  }

  async decide(applicationId: string, reviewerId: number, outcome: DecisionOutcome, reason: string) {
    const application = await this.repository.decide(applicationId, reviewerId, outcome, reason);
    if (!application) throw new ConflictError(ERROR_MESSAGES.APPLICATION_NOT_READY_FOR_DECISION);
    return this.get(applicationId);
  }

  async retry(applicationId: string, reviewerId: number): Promise<void> {
    const queued = await this.repository.retryVerification(applicationId, reviewerId);
    if (!queued) throw new ConflictError(ERROR_MESSAGES.APPLICATION_CANNOT_BE_RETRIED);
  }
}
