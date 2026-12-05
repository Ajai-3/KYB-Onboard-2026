#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5b624403ebe7f8ae16884a59f1d5d8999722f03956917f45f085824c09aab4f8/contract';
import startContract from '../../snapshots/5b624403ebe7f8ae16884a59f1d5d8999722f03956917f45f085824c09aab4f8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b11e5b7bbc1106c7a27f96af2b181003b2747cb74d9f6d2a117cfd5fefc018e0/contract';
import endContract from '../../snapshots/b11e5b7bbc1106c7a27f96af2b181003b2747cb74d9f6d2a117cfd5fefc018e0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        columns: [
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('attempt', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('details', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('jobId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('outcome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('step', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        index: 'AiReviewAuditEvent_applicationId_createdAt_idx_9384a092',
        columns: ['applicationId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        index: 'AiReviewAuditEvent_applicationId_idx_8158f91a',
        columns: ['applicationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        index: 'AiReviewAuditEvent_jobId_createdAt_idx_a27795fd',
        columns: ['jobId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        index: 'AiReviewAuditEvent_jobId_idx_623c8f77',
        columns: ['jobId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        foreignKey: {
          name: 'AiReviewAuditEvent_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AiReviewAuditEvent',
        foreignKey: {
          name: 'AiReviewAuditEvent_jobId_fkey',
          columns: ['jobId'],
          references: { schema: 'public', table: 'VerificationJob', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
