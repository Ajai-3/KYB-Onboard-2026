import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IGetOwnedBusinessApplicationUseCase {
  execute(applicationId: string, ownerId: number): Promise<ApplicationResponseDTO>;
}
