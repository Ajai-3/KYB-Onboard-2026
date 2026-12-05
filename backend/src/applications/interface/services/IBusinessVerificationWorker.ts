import type { VerificationJobPayload } from "../../../domain/repositories/IBusinessApplicationRepository.js";

export interface IBusinessVerificationWorker {
  process(job: VerificationJobPayload): Promise<void>;
}
