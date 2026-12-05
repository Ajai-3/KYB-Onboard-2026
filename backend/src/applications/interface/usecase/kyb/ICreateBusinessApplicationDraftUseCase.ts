import type { BusinessDetails } from "../../../../domain/types/application.types.js";
import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface ICreateBusinessApplicationDraftUseCase {
  execute(ownerId: number, input: BusinessDetails): Promise<ApplicationResponseDTO>;
}
