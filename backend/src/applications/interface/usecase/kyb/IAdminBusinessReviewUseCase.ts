import type { ApplicationResponseDTO, ReviewQueueResponseDTO } from "../../dto/kyb/BusinessApplicationDTO.js";
import type { ApplicationStatus, DecisionOutcome } from "../../../../domain/types/application.types.js";

export interface IAdminBusinessReviewUseCase {
  list(input: { status?: ApplicationStatus; page: number; search?: string }): Promise<ReviewQueueResponseDTO>;
  get(applicationId: string): Promise<ApplicationResponseDTO>;
  decide(applicationId: string, reviewerId: number, outcome: DecisionOutcome, reason: string): Promise<ApplicationResponseDTO>;
  retry(applicationId: string, reviewerId: number): Promise<void>;
}
