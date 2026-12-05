import type { BusinessDetails } from "../../../../domain/types/application.types.js";
import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IBusinessApplicationUseCase {
  createDraft(ownerId: number, input: BusinessDetails): Promise<ApplicationResponseDTO>;
  updateDraft(applicationId: string, ownerId: number, input: BusinessDetails): Promise<ApplicationResponseDTO>;
  listOwned(ownerId: number): Promise<ApplicationResponseDTO[]>;
  getOwned(applicationId: string, ownerId: number): Promise<ApplicationResponseDTO>;
}
