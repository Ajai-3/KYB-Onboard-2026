import type { AdminAiReviewAuditPageDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IGetAdminAiReviewAuditUseCase {
  execute(applicationId: string, page: number): Promise<AdminAiReviewAuditPageDTO>;
}
