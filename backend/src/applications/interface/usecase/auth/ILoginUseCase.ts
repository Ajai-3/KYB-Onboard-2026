import type { LoginDTO, LoginResultDTO } from "../../dto/auth/AuthDTO.js";

export default interface ILoginUseCase {
  execute(dto: LoginDTO): Promise<LoginResultDTO>;
}
