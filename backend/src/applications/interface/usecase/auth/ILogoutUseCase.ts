import type { LogoutDTO } from "../../dto/auth/AuthDTO.js";

export default interface ILogoutUseCase {
  execute(dto: LogoutDTO): Promise<void>;
}
