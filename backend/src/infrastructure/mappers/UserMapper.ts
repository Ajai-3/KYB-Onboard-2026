import { UserEntity } from "../../domain/entities/User.js";
import type { UserRole, UserStatus } from "../../domain/types/user.types.js";

export function mapUserRow(row: {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): UserEntity {
  return new UserEntity(
    row.id,
    row.name,
    row.email,
    row.password,
    row.role as UserRole,
    row.status as UserStatus,
    row.createdAt,
    row.updatedAt,
  );
}
