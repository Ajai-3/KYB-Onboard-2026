export interface IBaseRepository<T> {
  delete(where: Partial<T>): Promise<boolean>;
  findById(where: Partial<T>): Promise<T | null>;
  create(item: Partial<T>): Promise<T>;
  update(where: Partial<T>, item: Partial<T>): Promise<T | null>;
}
