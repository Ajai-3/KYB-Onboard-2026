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

  async execute(ownerId: number) {
    const records = await this.repository.listOwned(ownerId);
    return records.map((record) => toApplicationResponse(record, null));
  }
}
