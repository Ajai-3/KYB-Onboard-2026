import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface ISubmitBusinessApplicationUseCase {
  execute(applicationId: string, ownerId: number): Promise<ApplicationResponseDTO>;
}
