import type { UploadRequestDTO, UploadUrlResultDTO } from "../../dto/kyb/BusinessApplicationDTO.js";

export interface IIssueApplicationUploadUseCase {
  execute(applicationId: string, ownerId: number, input: UploadRequestDTO): Promise<UploadUrlResultDTO>;
}
