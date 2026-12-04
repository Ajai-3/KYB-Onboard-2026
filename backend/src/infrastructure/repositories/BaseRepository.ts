import type { IBaseRepository } from "../../domain/repositories/IBaseRepository.js";

interface RepositoryModel<T> {
  where(criteria: Partial<T>): {
    first(): Promise<unknown | null>;
    update(item: Partial<T>): Promise<unknown | null>;
    delete(): Promise<unknown | null>;
  };
  create(item: Partial<T>): Promise<unknown>;
}

export class BaseRepository<T> implements IBaseRepository<T> {
  protected model!: RepositoryModel<T>;
  protected mapToEntity: (row: unknown) => T = (row) => row as T;

  async findById(where: Partial<T>): Promise<T | null> {
    const row = await this.model.where(where).first();
    return row ? this.mapToEntity(row) : null;
  }

  async create(item: Partial<T>): Promise<T> {
    return this.mapToEntity(await this.model.create(item));
  }

  async update(where: Partial<T>, item: Partial<T>): Promise<T | null> {
    const row = await this.model.where(where).update(item);
    return row ? this.mapToEntity(row) : null;
  }

  async delete(where: Partial<T>): Promise<boolean> {
    return (await this.model.where(where).delete()) !== null;
  }
}
