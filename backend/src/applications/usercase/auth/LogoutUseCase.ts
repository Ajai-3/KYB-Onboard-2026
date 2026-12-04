import { injectable } from "inversify";
import type { LogoutDTO } from "../../interface/dto/auth/AuthDTO.js";
import type ILogoutUseCase from "../../interface/usecase/auth/ILogoutUseCase.js";

@injectable()
export class LogoutUseCase implements ILogoutUseCase {
  async execute(_dto: LogoutDTO): Promise<void> {
    // Stateless JWT refresh cookie is cleared by the controller.
    // Hook for future refresh token revocation / denylist if needed.
  }
}
