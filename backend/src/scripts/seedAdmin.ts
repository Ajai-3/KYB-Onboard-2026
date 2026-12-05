import "reflect-metadata";
import { z } from "zod";
import { connectDatabase, db } from "../infrastructure/config/db.js";
import { container } from "../infrastructure/invercify/invercify.config.js";
import { TYPES } from "../infrastructure/invercify/types.js";
import type { IUserRepository } from "../domain/repositories/IUserRepository.js";
import { ROLE, STATUS } from "../domain/types/user.types.js";
import { hashPassword } from "../shared/utils/passwordHelper.js";
import { env } from "../infrastructure/config/env.js";
import { logger } from "../shared/utils/logger.js";

const credentialsSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(12),
  name: z.string().trim().min(1).max(120),
});

async function seedAdmin(): Promise<void> {
  const result = credentialsSchema.safeParse({
    email: env.kyb.adminEmail,
    password: env.kyb.adminPassword,
    name: env.kyb.adminName,
  });
  if (!result.success) {
    throw new Error("Set KYB_ADMIN_EMAIL and a 12-character KYB_ADMIN_PASSWORD before seeding an admin");
  }

  await connectDatabase();
  const repository = container.get<IUserRepository>(TYPES.IUserRepository);
  const existing = await repository.findByEmail(result.data.email);
  if (existing) {
    if (existing.role !== ROLE.ADMIN) {
      throw new Error("The configured admin email already belongs to a non-admin account");
    }
    logger.info("Administrator account already exists");
    return;
  }

  await repository.create({
    name: result.data.name,
    email: result.data.email,
    password: await hashPassword(result.data.password),
    role: ROLE.ADMIN,
    status: STATUS.ACTIVE,
  });
  logger.info("Administrator account created");
}

void seedAdmin()
  .catch((error: unknown) => {
    logger.error("Administrator seed failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
