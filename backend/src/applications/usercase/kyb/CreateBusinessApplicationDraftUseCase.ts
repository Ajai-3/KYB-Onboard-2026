import { inject, injectable } from "inversify";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { BusinessDetails } from "../../../domain/types/application.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { ICreateBusinessApplicationDraftUseCase } from "../../interface/usecase/kyb/ICreateBusinessApplicationDraftUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class CreateBusinessApplicationDraftUseCase implements ICreateBusinessApplicationDraftUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
  ) {}

  async execute(ownerId: number, input: BusinessDetails) {
    const application = await this.repository.createDraft({ ownerId, ...input });
    const record = await this.repository.findOwned(application.id, ownerId);
    if (!record) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);
    return toApplicationResponse(record, null);
  }
}
