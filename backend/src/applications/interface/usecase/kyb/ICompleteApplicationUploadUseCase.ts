export interface ICompleteApplicationUploadUseCase {
  execute(applicationId: string, ownerId: number, documentId: string): Promise<void>;
}
