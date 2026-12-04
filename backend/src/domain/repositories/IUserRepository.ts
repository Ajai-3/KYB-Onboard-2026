import type { UserEntity } from "../entities/User.js";
import type { UserStatus } from "../types/user.types.js";
import type { IBaseRepository } from "./IBaseRepository.js";

export interface IUserRepository extends IBaseRepository<UserEntity> {
  findByEmail(email: string): Promise<UserEntity | null>;
  updateStatus(id: number, status: UserStatus): Promise<UserEntity | null>;
}
