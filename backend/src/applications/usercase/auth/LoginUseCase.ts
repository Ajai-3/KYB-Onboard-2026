import { inject, injectable } from "inversify";
import { toSafeUser } from "../../mappers/UserMapper.js";
import { STATUS } from "../../../domain/types/user.types.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { ForbiddenError } from "../../../domain/error/ForbiddenError.js";
import { comparePassword } from "../../../shared/utils/passwordHelper.js";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import type ILoginUseCase from "../../interface/usecase/auth/ILoginUseCase.js";
import type { LoginDTO, LoginResultDTO } from "../../interface/dto/auth/AuthDTO.js";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../../shared/utils/tokenHelper.js";

@injectable()
export class LoginUseCase implements ILoginUseCase {
  constructor(
    @inject(TYPES.IUserRepository)
    private readonly _userRepository: IUserRepository,
  ) {}

  async execute(dto: LoginDTO): Promise<LoginResultDTO> {

    const user = await this._userRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedError(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    const isMatch = await comparePassword(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    if (user.status === STATUS.BLOCKED) {
      throw new ForbiddenError(ERROR_MESSAGES.ACCOUNT_BLOCKED);
    }

    if (user.status === STATUS.PENDING) {
      throw new ForbiddenError(ERROR_MESSAGES.ACCOUNT_PENDING);
    }

    const payload = {
      userId: user.id,
      role: user.role,
      status: user.status,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: toSafeUser(user),
      accessToken,
      refreshToken,
    };
  }
}
