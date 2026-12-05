import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IGetAdminBusinessApplicationUseCase {
  execute(applicationId: string): Promise<ApplicationResponseDTO>;
}
