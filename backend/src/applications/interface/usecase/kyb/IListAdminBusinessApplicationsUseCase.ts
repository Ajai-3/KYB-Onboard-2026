import type { ApplicationStatus } from "../../../../domain/types/application.types.js";
import type { ReviewQueueResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IListAdminBusinessApplicationsUseCase {
  execute(input: { status?: ApplicationStatus; page: number; search?: string }): Promise<ReviewQueueResponseDTO>;
}
