import type { ApplicationResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";
import type { DecisionOutcome } from "../../../../domain/types/application.types.js";

export interface IDecideAdminBusinessApplicationUseCase {
  execute(applicationId: string, reviewerId: number, outcome: DecisionOutcome, reason: string): Promise<ApplicationResponseDTO>;
}
