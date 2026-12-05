import { inject, injectable } from "inversify";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { DecisionOutcome } from "../../../domain/types/application.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { IDecideAdminBusinessApplicationUseCase } from "../../interface/usecase/kyb/IDecideAdminBusinessApplicationUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class DecideAdminBusinessApplicationUseCase implements IDecideAdminBusinessApplicationUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async execute(applicationId: string, reviewerId: number, outcome: DecisionOutcome, reason: string) {
    const updatedApplication = await this.repository.decide(applicationId, reviewerId, outcome, reason);
    if (!updatedApplication) {
      throw new ConflictError(ERROR_MESSAGES.APPLICATION_NOT_READY_FOR_DECISION);
    }
    const record = await this.repository.findForReview(applicationId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl, true);
  }
}
