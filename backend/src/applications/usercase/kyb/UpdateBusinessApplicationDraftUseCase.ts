import { inject, injectable } from "inversify";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { BusinessDetails } from "../../../domain/types/application.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { IUpdateBusinessApplicationDraftUseCase } from "../../interface/usecase/kyb/IUpdateBusinessApplicationDraftUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class UpdateBusinessApplicationDraftUseCase implements IUpdateBusinessApplicationDraftUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async execute(applicationId: string, ownerId: number, input: BusinessDetails) {
    const application = await this.repository.updateDraft(applicationId, ownerId, input);
    if (!application) throw new NotFoundError(ERROR_MESSAGES.DRAFT_APPLICATION_NOT_FOUND);
    const record = await this.repository.findOwned(applicationId, ownerId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl);
  }
}
