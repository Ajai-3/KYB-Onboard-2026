import { inject, injectable } from "inversify";
import { toSafeUser } from "../../mappers/UserMapper.js";
import { ConflictError } from "../../../domain/error/ConflictError.js";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { hashPassword } from "../../../shared/utils/passwordHelper.js";
import { STATUS } from "../../../domain/types/user.types.js";
import { generateVerifyToken } from "../../../shared/utils/tokenHelper.js";
import type { IEmailService } from "../../interface/services/IEmailService.js";
import type {
  RegisterDTO,
  RegisterResultDTO,
} from "../../interface/dto/auth/AuthDTO.js";
import type IRegisterUseCase from "../../interface/usecase/auth/IRegisterUseCase.js";

@injectable()
export class RegisterUseCase implements IRegisterUseCase {
  constructor(
    @inject(TYPES.IUserRepository)
    private readonly _userRepository: IUserRepository,

    @inject(TYPES.IEmailService)
    private readonly _emailService: IEmailService,
  ) {}

  async execute(dto: RegisterDTO): Promise<RegisterResultDTO> {
    const email = dto.email;
    const existingUser = await this._userRepository.findByEmail(email);

    if (existingUser) {
      throw new ConflictError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
    }

    const hashedPassword = await hashPassword(dto.password);
    const createdUser = await this._userRepository.create({
      name: dto.name,
      email,
      password: hashedPassword,
      status: STATUS.PENDING,
    });

    const verifyToken = generateVerifyToken(createdUser.id, createdUser.email);

    try {
      await this._emailService.sendVerificationEmail({
        email: createdUser.email,
        name: createdUser.name,
        token: verifyToken,
      });
    } catch (error) {
      await this._userRepository.delete({ id: createdUser.id });
      throw error;
    }

    return {
      user: toSafeUser(createdUser),
    };
  }
}
