import type {
  RegisterDTO,
  RegisterResultDTO,
} from "../../dto/auth/AuthDTO.js";

export default interface IRegisterUseCase {
  execute(dto: RegisterDTO): Promise<RegisterResultDTO>;
}
