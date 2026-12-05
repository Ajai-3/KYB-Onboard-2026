import { inject, injectable } from "inversify";
import { toSafeUser } from "../../mappers/UserMapper.js";
import { STATUS } from "../../../domain/types/user.types.js";
import type { UserEntity } from "../../../domain/entities/User.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { NotFoundError } from "../../../domain/error/NotFoundError.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { ForbiddenError } from "../../../domain/error/ForbiddenError.js";
import { BadRequestError } from "../../../domain/error/BadRequestError.js";
import type IVerifyUseCase from "../../interface/usecase/auth/IVerifyUseCase.js";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccountToken,
} from "../../../shared/utils/tokenHelper.js";
import type {
  VerifyDTO,
  VerifyResultDTO,
} from "../../interface/dto/auth/AuthDTO.js";

@injectable()
export class VerifyUseCase implements IVerifyUseCase {
  constructor(
    @inject(TYPES.IUserRepository)
    private readonly _userRepository: IUserRepository,
  ) {}

  async execute(dto: VerifyDTO): Promise<VerifyResultDTO> {
    let decoded;
    try {
      decoded = verifyAccountToken(dto.token);
    } catch {
      throw new BadRequestError(ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN);
    }

    if (decoded.purpose !== "verify") {
      throw new BadRequestError(ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN);
    }

    const user = await this._userRepository.findById({ id: decoded.userId });
    if (!user) {
      throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    if (user.status === STATUS.BLOCKED) {
      throw new ForbiddenError(ERROR_MESSAGES.ACCOUNT_BLOCKED);
    }

    if (user.status === STATUS.ACTIVE) {
      return this.createVerifyResult(user);
    }

    const updatedUser = await this._userRepository.updateStatus(
      user.id,
      STATUS.ACTIVE,
    );
    if (!updatedUser) {
      throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    return this.createVerifyResult(updatedUser);
  }

  private createVerifyResult(user: UserEntity): VerifyResultDTO {
    const payload = {
      userId: user.id,
      role: user.role,
      status: user.status,
    };

    return {
      user: toSafeUser(user),
      accessToken: generateAccessToken(payload),
      refreshToken: generateRefreshToken(payload),
    };
  }
}
