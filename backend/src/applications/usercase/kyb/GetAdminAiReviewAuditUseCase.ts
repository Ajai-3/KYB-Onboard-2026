import { inject, injectable } from "inversify";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { IGetAdminAiReviewAuditUseCase } from "../../interface/usecase/kyb/IGetAdminAiReviewAuditUseCase.js";

const PAGE_SIZE = 50;

@injectable()
export class GetAdminAiReviewAuditUseCase implements IGetAdminAiReviewAuditUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
  ) {}

  async execute(applicationId: string, page: number) {
    const result = await this.repository.listAiReviewAuditEvents(applicationId, page, PAGE_SIZE);
    if (!result) throw new NotFoundError(ERROR_MESSAGES.APPLICATION_NOT_FOUND);

    return {
      applicationId,
      events: result.events.map((event) => ({
        ...event,
        createdAt: event.createdAt.toISOString(),
      })),
      pageInfo: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / result.pageSize)),
      },
    };
  }
}
