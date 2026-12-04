import type { SafeUser } from "../../../../domain/types/user.types.js";

export interface LoginDTO {
  email: string;
  password: string;
}

export interface LoginResultDTO {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResultDTO {
  user: SafeUser;
}

export interface VerifyDTO {
  token: string;
}

export interface VerifyResultDTO {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export interface LogoutDTO {
  refreshToken?: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface RefreshTokenResultDTO {
  user: SafeUser;
  accessToken: string;
}
