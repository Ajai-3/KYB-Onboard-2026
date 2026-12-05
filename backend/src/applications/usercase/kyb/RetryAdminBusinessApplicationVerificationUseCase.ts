import { inject, injectable } from "inversify";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { IRetryAdminBusinessApplicationVerificationUseCase } from "../../interface/usecase/kyb/IRetryAdminBusinessApplicationVerificationUseCase.js";

@injectable()
export class RetryAdminBusinessApplicationVerificationUseCase implements IRetryAdminBusinessApplicationVerificationUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
  ) {}

  async execute(applicationId: string, reviewerId: number): Promise<void> {
    const queued = await this.repository.retryVerification(applicationId, reviewerId);
    if (!queued) throw new ConflictError(ERROR_MESSAGES.APPLICATION_CANNOT_BE_RETRIED);
  }
}
