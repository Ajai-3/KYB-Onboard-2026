import type { UserEntity } from "../../domain/entities/User.js";
import type { SafeUser } from "../../domain/types/user.types.js";

export function toSafeUser(user: UserEntity): SafeUser {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
