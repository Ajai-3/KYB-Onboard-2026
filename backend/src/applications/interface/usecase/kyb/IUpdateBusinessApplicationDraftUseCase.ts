import type { BusinessDetails } from "../../../../domain/types/application.types.js";
import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IUpdateBusinessApplicationDraftUseCase {
  execute(applicationId: string, ownerId: number, input: BusinessDetails): Promise<ApplicationResponseDTO>;
}
