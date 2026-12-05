export interface IRetryAdminBusinessApplicationVerificationUseCase {
  execute(applicationId: string, reviewerId: number): Promise<void>;
}
