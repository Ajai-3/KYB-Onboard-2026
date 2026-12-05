import { inject, injectable } from "inversify";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import type { IListOwnedBusinessApplicationsUseCase } from "../../interface/usecase/kyb/IListOwnedBusinessApplicationsUseCase.js";
import { toApplicationResponse } from "../../mappers/BusinessApplicationMapper.js";

@injectable()
export class ListOwnedBusinessApplicationsUseCase implements IListOwnedBusinessApplicationsUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
  ) {}

  async execute(input: { ownerId: number; page: number; filter: "ALL" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED"; search?: string }) {
    const result = await this.repository.listOwned({ ...input, pageSize: 4 });
    return {
      applications: result.applications.map((record) => toApplicationResponse(record, null)),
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
