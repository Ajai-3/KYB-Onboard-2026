import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '../../../prisma/contract.js';
import contractJson from '../../../prisma/contract.json' with { type: 'json' };
import { env } from './env.js';
import { logger } from '../../shared/utils/logger.js';

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: env.databaseUrl,
  poolOptions: {
    max: env.databasePoolMax,
  },
});

export async function connectDatabase(): Promise<void> {
  await db.connect();
  logger.info('Database connected');
}
