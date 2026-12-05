import { inject, injectable } from "inversify";
import { env } from "../../../infrastructure/config/env.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import type { IObjectStorageService } from "../../interface/services/IObjectStorageService.js";
import type { IBusinessApplicationRepository } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import type { ICompleteApplicationUploadUseCase } from "../../interface/usecase/kyb/ICompleteApplicationUploadUseCase.js";

@injectable()
export class CompleteApplicationUploadUseCase implements ICompleteApplicationUploadUseCase {
  constructor(
    @inject(TYPES.IBusinessApplicationRepository)
    private readonly repository: IBusinessApplicationRepository,
    @inject(TYPES.IObjectStorageService)
    private readonly objectStorage: IObjectStorageService,
  ) {}

  async execute(applicationId: string, ownerId: number, documentId: string): Promise<void> {
    const pending = await this.repository.findPendingUpload(applicationId, ownerId, documentId);
    if (!pending) throw new NotFoundError(ERROR_MESSAGES.PENDING_UPLOAD_NOT_FOUND);
    const stored = await this.objectStorage.verifyUploadedObject({
      objectKey: pending.objectKey,
      contentType: pending.contentType,
      expectedSizeBytes: pending.sizeBytes,
      maxBytes: env.kyb.maxUploadBytes,
    });
    const validSignature = pending.contentType === "application/pdf"
      ? stored.body.subarray(0, 5).toString("ascii") === "%PDF-"
      : stored.body[0] === 0xff && stored.body[1] === 0xd8 && stored.body[2] === 0xff;
    if (!validSignature) throw new ConflictError(ERROR_MESSAGES.DOCUMENT_SIGNATURE_MISMATCH);

    const result = await this.repository.markUploadReady(
      applicationId,
      ownerId,
      documentId,
      stored.sizeBytes,
      stored.checksum,
    );
    if (!result) throw new ConflictError(ERROR_MESSAGES.DRAFT_CHANGED_DURING_UPLOAD);
    if (result.previousObjectKey) {
      try {
        await this.objectStorage.deleteObject(result.previousObjectKey);
      } catch {
        // Storage lifecycle rules can remove a replaced draft object later.
      }
    }
  }
}
