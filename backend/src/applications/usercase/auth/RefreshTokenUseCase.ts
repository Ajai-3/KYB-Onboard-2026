import { inject, injectable } from "inversify";
import { ForbiddenError } from "../../../domain/error/ForbiddenError.js";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import { STATUS } from "../../../domain/types/user.types.js";
import { toSafeUser } from "../../mappers/UserMapper.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import {
  generateAccessToken,
  verifyRefreshToken,
} from "../../../shared/utils/tokenHelper.js";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import type {
  RefreshTokenDTO,
  RefreshTokenResultDTO,
} from "../../interface/dto/auth/AuthDTO.js";
import type IRefreshTokenUseCase from "../../interface/usecase/auth/IRefreshTokenUseCase.js";

@injectable()
export class RefreshTokenUseCase implements IRefreshTokenUseCase {
  constructor(
    @inject(TYPES.IUserRepository)
    private readonly _userRepository: IUserRepository,
  ) {}

  async execute(dto: RefreshTokenDTO): Promise<RefreshTokenResultDTO> {
    let payload;
    try {
      payload = verifyRefreshToken(dto.refreshToken);
    } catch {
      throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    }

    const user = await this._userRepository.findById({ id: payload.userId });
    if (!user) {
      throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
    }

    if (user.status === STATUS.BLOCKED) {
      throw new ForbiddenError(ERROR_MESSAGES.ACCOUNT_BLOCKED);
    }
    if (user.status === STATUS.PENDING) {
      throw new ForbiddenError(ERROR_MESSAGES.ACCOUNT_PENDING);
    }

    return {
      user: toSafeUser(user),
      accessToken: generateAccessToken({
        userId: user.id,
        role: user.role,
        status: user.status,
      }),
    };
  }
}
