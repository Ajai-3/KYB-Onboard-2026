export const ROLE = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof ROLE)[keyof typeof ROLE];

export const STATUS = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  BLOCKED: "BLOCKED",
} as const;

export type UserStatus = (typeof STATUS)[keyof typeof STATUS];

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface SafeUser {
  id: number;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthPayload {
  userId: number;
  role: UserRole;
  status: UserStatus;
}
