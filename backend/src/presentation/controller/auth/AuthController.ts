import RESPONSE_MESSAGES from "../../../shared/constants/responseMessages.js";
import { logger } from "../../../shared/utils/logger.js";
import type { NextFunction, Request, Response } from "express";
import { inject, injectable } from "inversify";

import type {
  LoginDTO,
  LogoutDTO,
  RegisterDTO,
  RefreshTokenDTO,
  VerifyDTO,
} from "../../../applications/interface/dto/auth/AuthDTO.js";
import type ILoginUseCase from "../../../applications/interface/usecase/auth/ILoginUseCase.js";
import type ILogoutUseCase from "../../../applications/interface/usecase/auth/ILogoutUseCase.js";
import type IRegisterUseCase from "../../../applications/interface/usecase/auth/IRegisterUseCase.js";
import type IRefreshTokenUseCase from "../../../applications/interface/usecase/auth/IRefreshTokenUseCase.js";
import type IVerifyUseCase from "../../../applications/interface/usecase/auth/IVerifyUseCase.js";
import { UnauthorizedError } from "../../../domain/error/UnauthorizedError.js";
import { TYPES } from "../../../infrastructure/invercify/types.js";
import { HttpStatus } from "../../../shared/constants/HttpStatus.js";
import ERROR_MESSAGES from "../../../shared/constants/errorMessages.js";
import { sendResponse } from "../../../shared/utils/apiResponse.js";
import {
  removeCookie,
  setCookie,
} from "../../../shared/utils/cookieHelpper.js";
import { validateWithZod } from "../../../shared/utils/zodValidator.js";
import { loginSchema, registerSchema } from "../../../shared/validators/auth/authSchema.js";
import { verifySchema } from "../../../shared/validators/auth/verifySchema.js";
import type { IAuthController } from "../../interface/auth/IAuthController.js";

@injectable()
export class AuthController implements IAuthController {
  constructor(
    @inject(TYPES.ILoginUseCase)
    private readonly _loginUseCase: ILoginUseCase,

    @inject(TYPES.IRegisterUseCase)
    private readonly _registerUseCase: IRegisterUseCase,

    @inject(TYPES.IVerifyUseCase)
    private readonly _verifyUseCase: IVerifyUseCase,

    @inject(TYPES.ILogoutUseCase)
    private readonly _logoutUseCase: ILogoutUseCase,

    @inject(TYPES.IRefreshTokenUseCase)
    private readonly _refreshTokenUseCase: IRefreshTokenUseCase,
  ) {}

  //# ================================================================================================================
  //# USER LOGIN
  //# ================================================================================================================
  //# POST /api/v1/auth/login
  //# Request body: { email, password }
  //# This controller allows the user to login to their account
  //# ================================================================================================================

  login = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto: LoginDTO = validateWithZod(loginSchema, req.body);

      const { user, accessToken, refreshToken } =
        await this._loginUseCase.execute(dto);

      if (refreshToken) {
        setCookie(res, refreshToken, "refresh_token");
      }

      logger.info("User logged in");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.LOGIN_SUCCESS, {
        user,
        accessToken,
      });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# USER REGISTER
  //# ================================================================================================================
  //# POST /api/v1/auth/register
  //# Request body: { name, email, password }
  //# This controller allows a new user to register an account
  //# ================================================================================================================

  register = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto: RegisterDTO = validateWithZod(registerSchema, req.body);

      const result = await this._registerUseCase.execute(dto);

      logger.info("User registered");
      sendResponse(res, HttpStatus.CREATED, RESPONSE_MESSAGES.REGISTRATION_SUCCESS, {
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# VERIFY USER
  //# ================================================================================================================
  //# PATCH /api/v1/auth/verify
  //# Request query: { token }
  //# This controller verifies the user's account
  //# ================================================================================================================

  verify = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto: VerifyDTO = validateWithZod(verifySchema, {
        token: req.query.token,
      });

      const { refreshToken, ...result } = await this._verifyUseCase.execute(dto);
      setCookie(res, refreshToken, "refresh_token");

      logger.info("User account verified");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.VERIFICATION_SUCCESS, {
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# USER LOGOUT
  //# ================================================================================================================
  //# POST /api/v1/auth/logout
  //# This controller logs out the authenticated user
  //# ================================================================================================================

  logout = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refresh_token as string | undefined;

      const dto: LogoutDTO = { refreshToken };
      await this._logoutUseCase.execute(dto);

      removeCookie(res, "refresh_token");

      logger.info("User logged out");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.LOGOUT_SUCCESS, {});
    } catch (error) {
      next(error);
    }
  };

  //# ================================================================================================================
  //# USER REFRESH TOKEN
  //# ================================================================================================================
  //# POST /api/v1/auth/refresh
  //# This controller give new access token
  //# ================================================================================================================

  refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refresh_token as string | undefined;
      if (!refreshToken) {
        throw new UnauthorizedError(ERROR_MESSAGES.UNAUTHORIZED);
      }

      const dto: RefreshTokenDTO = { refreshToken };
      const result = await this._refreshTokenUseCase.execute(dto);

      logger.info("Access token refreshed");
      sendResponse(res, HttpStatus.OK, RESPONSE_MESSAGES.TOKEN_REFRESHED, {
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
}
