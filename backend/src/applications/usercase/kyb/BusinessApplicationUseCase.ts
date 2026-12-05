import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { inject, injectable } from "inversify";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { BusinessDetails } from "../../../domain/types/application.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { IBusinessApplicationUseCase } from "../../interface/usecase/kyb/IBusinessApplicationUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class BusinessApplicationUseCase implements IBusinessApplicationUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async createDraft(ownerId: number, input: BusinessDetails) {
    const application = await this.repository.createDraft({ ownerId, ...input });
    const record = await this.repository.findOwned(application.id, ownerId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    return toApplicationResponse(record, null);
  }

  async updateDraft(applicationId: string, ownerId: number, input: BusinessDetails) {
    const application = await this.repository.updateDraft(applicationId, ownerId, input);
    if (!application) throw new NotFoundError(ERROR_MESSAGES.DRAFT_APPLICATION_NOT_FOUND);
    const record = await this.repository.findOwned(applicationId, ownerId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl);
  }

  async listOwned(ownerId: number) {
    const records = await this.repository.listOwned(ownerId);
    return records.map((record) => toApplicationResponse(record, null));
  }

  async getOwned(applicationId: string, ownerId: number) {
    const record = await this.repository.findOwned(applicationId, ownerId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    const downloadUrl = record.document
      ? await this.objectStorage.createDownloadUrl(record.document.objectKey)
      : null;
    return toApplicationResponse(record, downloadUrl);
  }
}
