import { inject, injectable } from "inversify";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { ApplicationStatus } from "../../../domain/types/application.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import type { IListAdminBusinessApplicationsUseCase } from "../../interface/usecase/kyb/IListAdminBusinessApplicationsUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class ListAdminBusinessApplicationsUseCase implements IListAdminBusinessApplicationsUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
  ) {}

  async execute(input: { status?: ApplicationStatus; page: number; search?: string }) {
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
}
