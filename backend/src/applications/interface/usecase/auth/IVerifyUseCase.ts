import type { VerifyDTO, VerifyResultDTO } from "../../dto/auth/AuthDTO.js";

export default interface IVerifyUseCase {
  execute(dto: VerifyDTO): Promise<VerifyResultDTO>;
}
