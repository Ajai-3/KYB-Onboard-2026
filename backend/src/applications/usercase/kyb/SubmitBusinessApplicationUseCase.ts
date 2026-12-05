import { inject, injectable } from "inversify";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { ISubmitBusinessApplicationUseCase } from "../../interface/usecase/kyb/ISubmitBusinessApplicationUseCase.js";

@injectable()
export class SubmitBusinessApplicationUseCase implements ISubmitBusinessApplicationUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async execute(applicationId: string, ownerId: number) {
    const application = await this.repository.submit(applicationId, ownerId);
    if (!application) {
      throw new ConflictError(ERROR_MESSAGES.APPLICATION_INCOMPLETE_FOR_SUBMISSION);
    }
    const record = await this.repository.findOwned(applicationId, ownerId);
    if (!record) throw new ConflictError(ERROR_MESSAGES.APPLICATION_LOAD_AFTER_SUBMISSION_FAILED);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl);
  }
}
