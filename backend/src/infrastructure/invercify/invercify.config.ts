import { Container } from "inversify";
import type ILoginUseCase from "../../applications/interface/usecase/auth/ILoginUseCase.js";
import type ILogoutUseCase from "../../applications/interface/usecase/auth/ILogoutUseCase.js";
import type IRegisterUseCase from "../../applications/interface/usecase/auth/IRegisterUseCase.js";
import type IRefreshTokenUseCase from "../../applications/interface/usecase/auth/IRefreshTokenUseCase.js";
import type IVerifyUseCase from "../../applications/interface/usecase/auth/IVerifyUseCase.js";
import { LoginUseCase } from "../../applications/usercase/auth/LoginUseCase.js";
import { LogoutUseCase } from "../../applications/usercase/auth/LogoutUseCase.js";
import { RegisterUseCase } from "../../applications/usercase/auth/RegisterUseCase.js";
import { RefreshTokenUseCase } from "../../applications/usercase/auth/RefreshTokenUseCase.js";
import { VerifyUseCase } from "../../applications/usercase/auth/VerifyUseCase.js";
import type { IUserRepository } from "../../domain/repositories/IUserRepository.js";
import type { IEmailService } from "../../applications/interface/services/IEmailService.js";
import { AuthController } from "../../presentation/controller/auth/AuthController.js";
import type { IAuthController } from "../../presentation/interface/auth/IAuthController.js";
import { UserRepository } from "../repositories/UserRepository.js";
import { NodemailerEmailService } from "../email/NodemailerEmailService.js";
import { TYPES } from "./types.js";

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

export { container };
