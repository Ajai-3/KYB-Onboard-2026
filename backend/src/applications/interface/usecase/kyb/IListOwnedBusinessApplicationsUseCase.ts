import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IListOwnedBusinessApplicationsUseCase {
  execute(ownerId: number): Promise<ApplicationResponseDTO[]>;
}
