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
import { AdminBusinessReviewUseCase } from "../../applications/usercase/kyb/AdminBusinessReviewUseCase.js";
import { BusinessApplicationUseCase } from "../../applications/usercase/kyb/BusinessApplicationUseCase.js";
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
import type { IBusinessApplicationUseCase } from "../../applications/interface/usecase/kyb/IBusinessApplicationUseCase.js";
import type { IAdminBusinessReviewUseCase } from "../../applications/interface/usecase/kyb/IAdminBusinessReviewUseCase.js";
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
  .bind<IBusinessApplicationUseCase>(TYPES.IBusinessApplicationUseCase)
  .to(BusinessApplicationUseCase)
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
  .bind<IAdminBusinessReviewUseCase>(TYPES.IAdminBusinessReviewUseCase)
  .to(AdminBusinessReviewUseCase)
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
