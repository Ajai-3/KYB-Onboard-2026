import { injectable } from "inversify";
import type { UserEntity } from "../../domain/entities/User.js";
import type { IUserRepository } from "../../domain/repositories/IUserRepository.js";
import type { UserStatus } from "../../domain/types/user.types.js";
import { db } from "../config/db.js";
import { mapUserRow } from "../mappers/UserMapper.js";
import { BaseRepository } from "./BaseRepository.js";

@injectable()
export class UserRepository
  extends BaseRepository<UserEntity>
  implements IUserRepository
{
  protected override model = db.orm.public.User;
  protected override mapToEntity = (row: unknown) =>
    mapUserRow(row as Parameters<typeof mapUserRow>[0]);

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.findById({ email });
  }

  async updateStatus(
    id: number,
    status: UserStatus,
  ): Promise<UserEntity | null> {
    return this.update({ id }, { status });
  }
}
