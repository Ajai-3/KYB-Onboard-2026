import type { OwnedApplicationFilter } from "../../../../domain/repositories/IBusinessApplicationRepository.js";
import type { OwnedApplicationPageDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IListOwnedBusinessApplicationsUseCase {
  execute(input: {
    ownerId: number;
    page: number;
    filter: OwnedApplicationFilter;
    search?: string;
  }): Promise<OwnedApplicationPageDTO>;
}
