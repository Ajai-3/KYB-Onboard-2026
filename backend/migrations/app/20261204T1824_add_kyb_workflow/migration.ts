#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2d27ca257ff0c5fd9e4454c122609657a6c194016cb4d1d0bcd8d447d38b01d7/contract';
import endContract from '../../snapshots/2d27ca257ff0c5fd9e4454c122609657a6c194016cb4d1d0bcd8d447d38b01d7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4fc5d5de68f9c0598a04a54037dc5e444a51c9ef2ef76f54ee823e1badbdb107/contract';
import startContract from '../../snapshots/4fc5d5de68f9c0598a04a54037dc5e444a51c9ef2ef76f54ee823e1badbdb107/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ApplicationDecision',
        columns: [
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('outcome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('reviewerId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ApplicationDecision_outcome_check_e830b380',
            sql`"outcome" IN ('APPROVED', 'REJECTED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ApplicationDocument',
        columns: [
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('checksum', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('contentType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isCurrent', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('objectKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('originalFileName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sizeBytes', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING_UPLOAD'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('verifiedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ApplicationDocument_status_check_411a8a38',
            sql`"status" IN ('PENDING_UPLOAD', 'READY', 'REJECTED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ApplicationReview',
        columns: [
          col('aiFindings', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('comparisons', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('extractedFields', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('extractedText', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('geminiModel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ocrEngine', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        columns: [
          col('actorUserId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ApplicationStatusEvent_status_check_9bd49ebd',
            sql`"status" IN ('DRAFT', 'SUBMITTED', 'PROCESSING', 'AI_REVIEWED', 'APPROVED', 'REJECTED', 'PROCESSING_FAILED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'BusinessApplication',
        columns: [
          col('businessName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('contactEmail', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ownerId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ownerName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('registrationExpiry', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('registrationNumber', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('revision', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('submittedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'BusinessApplication_status_check_9bd49ebd',
            sql`"status" IN ('DRAFT', 'SUBMITTED', 'PROCESSING', 'AI_REVIEWED', 'APPROVED', 'REJECTED', 'PROCESSING_FAILED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'OutboxEvent',
        columns: [
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('availableAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('eventType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('lastError', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('payload', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('publishedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'VerificationJob',
        columns: [
          col('applicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('lastErrorCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('QUEUED'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'VerificationJob_status_check_221b8aea',
            sql`"status" IN ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ApplicationDecision',
        constraint: 'ApplicationDecision_applicationId_key',
        columns: ['applicationId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ApplicationDocument',
        constraint: 'ApplicationDocument_objectKey_key',
        columns: ['objectKey'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ApplicationReview',
        constraint: 'ApplicationReview_applicationId_key',
        columns: ['applicationId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VerificationJob',
        constraint: 'VerificationJob_applicationId_key',
        columns: ['applicationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationDecision',
        index: 'ApplicationDecision_reviewerId_idx_25a27b4e',
        columns: ['reviewerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationDocument',
        index: 'ApplicationDocument_applicationId_idx_8158f91a',
        columns: ['applicationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationDocument',
        index: 'ApplicationDocument_applicationId_isCurrent_idx_b44503c2',
        columns: ['applicationId', 'isCurrent'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        index: 'ApplicationStatusEvent_actorUserId_idx_96dac96c',
        columns: ['actorUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        index: 'ApplicationStatusEvent_applicationId_createdAt_idx_9384a092',
        columns: ['applicationId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        index: 'ApplicationStatusEvent_applicationId_idx_8158f91a',
        columns: ['applicationId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BusinessApplication',
        index: 'BusinessApplication_ownerId_createdAt_idx_ffd2310a',
        columns: ['ownerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BusinessApplication',
        index: 'BusinessApplication_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BusinessApplication',
        index: 'BusinessApplication_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OutboxEvent',
        index: 'OutboxEvent_publishedAt_availableAt_idx_058776a6',
        columns: ['publishedAt', 'availableAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationDecision',
        foreignKey: {
          name: 'ApplicationDecision_reviewerId_fkey',
          columns: ['reviewerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationDecision',
        foreignKey: {
          name: 'ApplicationDecision_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationDocument',
        foreignKey: {
          name: 'ApplicationDocument_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationReview',
        foreignKey: {
          name: 'ApplicationReview_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        foreignKey: {
          name: 'ApplicationStatusEvent_actorUserId_fkey',
          columns: ['actorUserId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationStatusEvent',
        foreignKey: {
          name: 'ApplicationStatusEvent_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BusinessApplication',
        foreignKey: {
          name: 'BusinessApplication_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VerificationJob',
        foreignKey: {
          name: 'VerificationJob_applicationId_fkey',
          columns: ['applicationId'],
          references: { schema: 'public', table: 'BusinessApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
