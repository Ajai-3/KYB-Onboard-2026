import type {
  RefreshTokenDTO,
  RefreshTokenResultDTO,
} from "../../dto/auth/AuthDTO.js";

export default interface IRefreshTokenUseCase {
  execute(dto: RefreshTokenDTO): Promise<RefreshTokenResultDTO>;
}
