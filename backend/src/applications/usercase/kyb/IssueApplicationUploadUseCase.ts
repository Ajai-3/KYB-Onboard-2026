import { randomUUID } from "node:crypto";
import { inject, injectable } from "inversify";
import { env } from "../../../infrastructure/config/env.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { APPLICATION_STATUS } from "../../../domain/types/application.types.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { UploadRequestDTO, UploadUrlResultDTO } from "../../interface/dto/kyb/BusinessApplicationDTO.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { IIssueApplicationUploadUseCase } from "../../interface/usecase/kyb/IIssueApplicationUploadUseCase.js";

@injectable()
export class IssueApplicationUploadUseCase implements IIssueApplicationUploadUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async execute(applicationId: string, ownerId: number, input: UploadRequestDTO): Promise<UploadUrlResultDTO> {
    const application = await this.repository.findOwned(applicationId, ownerId);
    if (!application) throw new NotFoundError(ERROR_MESSAGES.DRAFT_APPLICATION_NOT_FOUND);
    if (application.application.status !== APPLICATION_STATUS.DRAFT) {
      throw new ConflictError(ERROR_MESSAGES.DOCUMENT_REPLACEMENT_FORBIDDEN);
    }

    const fileName = input.originalFileName.replace(/\\/g, "/").split("/").pop() ?? "";
    const extension = fileName.split(".").pop()?.toLowerCase();
    const isPdf = extension === "pdf" && input.contentType === "application/pdf";
    const isJpeg = (extension === "jpg" || extension === "jpeg") && input.contentType === "image/jpeg";
    if (!isPdf && !isJpeg) throw new ConflictError(ERROR_MESSAGES.INVALID_DOCUMENT_TYPE);
    if (input.sizeBytes > env.kyb.maxUploadBytes) {
      throw new ConflictError(ERROR_MESSAGES.DOCUMENT_TOO_LARGE);
    }

    const documentId = randomUUID();
    const objectKey = `kyb/${applicationId}/${documentId}`;
    await this.repository.createUpload({
      id: documentId,
      applicationId,
      ownerId,
      objectKey,
      originalFileName: fileName,
      contentType: input.contentType,
      sizeBytes: input.sizeBytes,
    });
    const policy = await this.objectStorage.createUploadPolicy({
      objectKey,
      contentType: input.contentType,
      maxBytes: env.kyb.maxUploadBytes,
    });
    return { documentId, uploadUrl: policy.url, fields: policy.fields, expiresInSeconds: policy.expiresInSeconds };
  }
}
