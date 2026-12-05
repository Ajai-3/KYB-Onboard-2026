import { TYPES } from "./types.js";
import { Container } from "inversify";
import { UserRepository } from "../repositories/UserRepository.js";
import { NodemailerEmailService } from "../email/NodemailerEmailService.js";
import { S3ObjectStorageService } from "../storage/S3ObjectStorageService.js";
import { LoginUseCase } from "../../applications/usercase/auth/LoginUseCase.js";
import { LogoutUseCase } from "../../applications/usercase/auth/LogoutUseCase.js";
import { VerifyUseCase } from "../../applications/usercase/auth/VerifyUseCase.js";
import { GeminiBusinessReviewService } from "../ai/GeminiBusinessReviewService.js";
import type { IUserRepository } from "../../domain/repositories/IUserRepository.js";
import { RegisterUseCase } from "../../applications/usercase/auth/RegisterUseCase.js";
import { AuthController } from "../../presentation/controller/auth/AuthController.js";
import { TesseractDocumentTextExtractor } from "../ocr/TesseractDocumentTextExtractor.js";
import type { IAuthController } from "../../presentation/interface/auth/IAuthController.js";
import type { IEmailService } from "../../applications/interface/services/IEmailService.js";
import type ILoginUseCase from "../../applications/interface/usecase/auth/ILoginUseCase.js";
import type ILogoutUseCase from "../../applications/interface/usecase/auth/ILogoutUseCase.js";
import type IVerifyUseCase from "../../applications/interface/usecase/auth/IVerifyUseCase.js";
import { RefreshTokenUseCase } from "../../applications/usercase/auth/RefreshTokenUseCase.js";
import { BusinessApplicationRepository } from "../repositories/BusinessApplicationRepository.js";
import type IRegisterUseCase from "../../applications/interface/usecase/auth/IRegisterUseCase.js";
import { BusinessVerificationWorker } from "../../applications/services/BusinessVerificationWorker.js";
import type IRefreshTokenUseCase from "../../applications/interface/usecase/auth/IRefreshTokenUseCase.js";
import { CreateBusinessApplicationDraftUseCase } from "../../applications/usercase/kyb/CreateBusinessApplicationDraftUseCase.js";
import { UpdateBusinessApplicationDraftUseCase } from "../../applications/usercase/kyb/UpdateBusinessApplicationDraftUseCase.js";
import { ListOwnedBusinessApplicationsUseCase } from "../../applications/usercase/kyb/ListOwnedBusinessApplicationsUseCase.js";
import { GetOwnedBusinessApplicationUseCase } from "../../applications/usercase/kyb/GetOwnedBusinessApplicationUseCase.js";
import { ListAdminBusinessApplicationsUseCase } from "../../applications/usercase/kyb/ListAdminBusinessApplicationsUseCase.js";
import { GetAdminBusinessApplicationUseCase } from "../../applications/usercase/kyb/GetAdminBusinessApplicationUseCase.js";
import { GetAdminAiReviewAuditUseCase } from "../../applications/usercase/kyb/GetAdminAiReviewAuditUseCase.js";
import { DecideAdminBusinessApplicationUseCase } from "../../applications/usercase/kyb/DecideAdminBusinessApplicationUseCase.js";
import { RetryAdminBusinessApplicationVerificationUseCase } from "../../applications/usercase/kyb/RetryAdminBusinessApplicationVerificationUseCase.js";
import type { IObjectStorageService } from "../../applications/interface/services/IObjectStorageService.js";
import type { IDocumentTextExtractor } from "../../applications/interface/services/IDocumentTextExtractor.js";
import { IssueApplicationUploadUseCase } from "../../applications/usercase/kyb/IssueApplicationUploadUseCase.js";
import type { IBusinessApplicationRepository } from "../../domain/repositories/IBusinessApplicationRepository.js";
import type { IAiBusinessReviewService } from "../../applications/interface/services/IAiBusinessReviewService.js";
import { AdminBusinessReviewController } from "../../presentation/controller/kyb/AdminBusinessReviewController.js";
import { BusinessApplicationController } from "../../presentation/controller/kyb/BusinessApplicationController.js";
import { CompleteApplicationUploadUseCase } from "../../applications/usercase/kyb/CompleteApplicationUploadUseCase.js";
import { SubmitBusinessApplicationUseCase } from "../../applications/usercase/kyb/SubmitBusinessApplicationUseCase.js";
import type { IBusinessVerificationWorker } from "../../applications/interface/services/IBusinessVerificationWorker.js";
import type { IBusinessApplicationController } from "../../presentation/interface/kyb/IBusinessApplicationController.js";
import type { IAdminBusinessReviewController } from "../../presentation/interface/kyb/IAdminBusinessReviewController.js";
import type { ICreateBusinessApplicationDraftUseCase } from "../../applications/interface/usecase/kyb/ICreateBusinessApplicationDraftUseCase.js";
import type { IUpdateBusinessApplicationDraftUseCase } from "../../applications/interface/usecase/kyb/IUpdateBusinessApplicationDraftUseCase.js";
import type { IListOwnedBusinessApplicationsUseCase } from "../../applications/interface/usecase/kyb/IListOwnedBusinessApplicationsUseCase.js";
import type { IGetOwnedBusinessApplicationUseCase } from "../../applications/interface/usecase/kyb/IGetOwnedBusinessApplicationUseCase.js";
import type { IListAdminBusinessApplicationsUseCase } from "../../applications/interface/usecase/kyb/IListAdminBusinessApplicationsUseCase.js";
import type { IGetAdminBusinessApplicationUseCase } from "../../applications/interface/usecase/kyb/IGetAdminBusinessApplicationUseCase.js";
import type { IGetAdminAiReviewAuditUseCase } from "../../applications/interface/usecase/kyb/IGetAdminAiReviewAuditUseCase.js";
import type { IDecideAdminBusinessApplicationUseCase } from "../../applications/interface/usecase/kyb/IDecideAdminBusinessApplicationUseCase.js";
import type { IRetryAdminBusinessApplicationVerificationUseCase } from "../../applications/interface/usecase/kyb/IRetryAdminBusinessApplicationVerificationUseCase.js";
import type { IIssueApplicationUploadUseCase } from "../../applications/interface/usecase/kyb/IIssueApplicationUploadUseCase.js";
import type { ICompleteApplicationUploadUseCase } from "../../applications/interface/usecase/kyb/ICompleteApplicationUploadUseCase.js";
import type { ISubmitBusinessApplicationUseCase } from "../../applications/interface/usecase/kyb/ISubmitBusinessApplicationUseCase.js";

const container = new Container();

// Repositories
container
  .bind<IUserRepository>(TYPES.IUserRepository)
  .to(UserRepository)
  .inSingletonScope();
container
  .bind<IEmailService>(TYPES.IEmailService)
  .to(NodemailerEmailService)
  .inSingletonScope();

// Use Cases
container
  .bind<ILoginUseCase>(TYPES.ILoginUseCase)
  .to(LoginUseCase)
  .inSingletonScope();
container
  .bind<IRegisterUseCase>(TYPES.IRegisterUseCase)
  .to(RegisterUseCase)
  .inSingletonScope();
container
  .bind<IVerifyUseCase>(TYPES.IVerifyUseCase)
  .to(VerifyUseCase)
  .inSingletonScope();
container
  .bind<ILogoutUseCase>(TYPES.ILogoutUseCase)
  .to(LogoutUseCase)
  .inSingletonScope();
container
  .bind<IRefreshTokenUseCase>(TYPES.IRefreshTokenUseCase)
  .to(RefreshTokenUseCase)
  .inSingletonScope();

// Controllers
container
  .bind<IAuthController>(TYPES.IAuthController)
  .to(AuthController)
  .inSingletonScope();

container
  .bind<IBusinessApplicationRepository>(TYPES.IBusinessApplicationRepository)
  .to(BusinessApplicationRepository)
  .inSingletonScope();
container
  .bind<IObjectStorageService>(TYPES.IObjectStorageService)
  .to(S3ObjectStorageService)
  .inSingletonScope();
container
  .bind<ICreateBusinessApplicationDraftUseCase>(TYPES.ICreateBusinessApplicationDraftUseCase)
  .to(CreateBusinessApplicationDraftUseCase)
  .inSingletonScope();
container
  .bind<IUpdateBusinessApplicationDraftUseCase>(TYPES.IUpdateBusinessApplicationDraftUseCase)
  .to(UpdateBusinessApplicationDraftUseCase)
  .inSingletonScope();
container
  .bind<IListOwnedBusinessApplicationsUseCase>(TYPES.IListOwnedBusinessApplicationsUseCase)
  .to(ListOwnedBusinessApplicationsUseCase)
  .inSingletonScope();
container
  .bind<IGetOwnedBusinessApplicationUseCase>(TYPES.IGetOwnedBusinessApplicationUseCase)
  .to(GetOwnedBusinessApplicationUseCase)
  .inSingletonScope();
container
  .bind<IIssueApplicationUploadUseCase>(TYPES.IIssueApplicationUploadUseCase)
  .to(IssueApplicationUploadUseCase)
  .inSingletonScope();
container
  .bind<ICompleteApplicationUploadUseCase>(TYPES.ICompleteApplicationUploadUseCase)
  .to(CompleteApplicationUploadUseCase)
  .inSingletonScope();
container
  .bind<ISubmitBusinessApplicationUseCase>(TYPES.ISubmitBusinessApplicationUseCase)
  .to(SubmitBusinessApplicationUseCase)
  .inSingletonScope();
container
  .bind<IListAdminBusinessApplicationsUseCase>(TYPES.IListAdminBusinessApplicationsUseCase)
  .to(ListAdminBusinessApplicationsUseCase)
  .inSingletonScope();
container
  .bind<IGetAdminBusinessApplicationUseCase>(TYPES.IGetAdminBusinessApplicationUseCase)
  .to(GetAdminBusinessApplicationUseCase)
  .inSingletonScope();
container
  .bind<IGetAdminAiReviewAuditUseCase>(TYPES.IGetAdminAiReviewAuditUseCase)
  .to(GetAdminAiReviewAuditUseCase)
  .inSingletonScope();
container
  .bind<IDecideAdminBusinessApplicationUseCase>(TYPES.IDecideAdminBusinessApplicationUseCase)
  .to(DecideAdminBusinessApplicationUseCase)
  .inSingletonScope();
container
  .bind<IRetryAdminBusinessApplicationVerificationUseCase>(TYPES.IRetryAdminBusinessApplicationVerificationUseCase)
  .to(RetryAdminBusinessApplicationVerificationUseCase)
  .inSingletonScope();
container
  .bind<IBusinessApplicationController>(TYPES.IBusinessApplicationController)
  .to(BusinessApplicationController)
  .inSingletonScope();
container
  .bind<IAdminBusinessReviewController>(TYPES.IAdminBusinessReviewController)
  .to(AdminBusinessReviewController)
  .inSingletonScope();
container
  .bind<IDocumentTextExtractor>(TYPES.IDocumentTextExtractor)
  .to(TesseractDocumentTextExtractor)
  .inSingletonScope();
container
  .bind<IAiBusinessReviewService>(TYPES.IAiBusinessReviewService)
  .to(GeminiBusinessReviewService)
  .inSingletonScope();
container
  .bind<IBusinessVerificationWorker>(TYPES.IBusinessVerificationWorker)
  .to(BusinessVerificationWorker)
  .inSingletonScope();

export { container };
