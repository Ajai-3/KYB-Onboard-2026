import ERROR_MESSAGES from "../../shared/constants/errorMessages.js";
import { randomUUID } from "node:crypto";
import { or } from "@prisma/orm-postgres/orm-client";
import { inject, injectable } from "inversify";
import type { Models } from "../../../prisma/contract.js";
import type { BusinessApplicationEntity } from "../../domain/entities/BusinessApplication.js";
import type { ApplicationDocumentEntity } from "../../domain/entities/ApplicationDocument.js";
import { ConflictError } from "../../domain/error/ConflictError.js";
import {
  canTransitionApplication,
  DECISION_OUTCOME,
  type AiReviewFindings,
  type ApplicationStatus,
  type BusinessDetails,
  type DecisionOutcome,
  type ExtractedBusinessFields,
  type FieldComparison,
  VERIFICATION_EVENT_TYPE,
  type VerificationEventType,
} from "../../domain/types/application.types.js";
import type {
  AiReviewAuditEventInput,
  AiReviewAuditPage,
  BusinessApplicationRecord,
  CreateDraftInput,
  CreateUploadInput,
  IBusinessApplicationRepository,
  OwnedApplicationFilter,
  OwnedApplicationPage,
  ReviewQueuePage,
  VerificationJobPayload,
} from "../../domain/repositories/IBusinessApplicationRepository.js";
import { APPLICATION_STATUS, DOCUMENT_STATUS, VERIFICATION_JOB_STATUS } from "../../domain/types/application.types.js";
import { db } from "../config/db.js";
import {
  mapApplicationDocumentRow,
  mapBusinessApplicationRow,
} from "../mappers/BusinessApplicationRowMapper.js";
import { BaseRepository } from "./BaseRepository.js";
import { outboxPayloadSchema, aiReviewFindingsSchema, extractedFieldsSchema, fieldComparisonSchema } from "../../shared/validators/kyb/kybSchemas.js";

type JsonValue = string | number | boolean | null | JsonValue[] | { readonly [key: string]: JsonValue };

@injectable()
export class BusinessApplicationRepository
  extends BaseRepository<BusinessApplicationEntity>
  implements IBusinessApplicationRepository
{
  protected override model = db.orm.public.BusinessApplication;
  protected override mapToEntity = (row: unknown) =>
    mapBusinessApplicationRow(row as Models.public_BusinessApplication);

  async createDraft(input: CreateDraftInput): Promise<BusinessApplicationEntity> {
    const now = new Date();
    const id = randomUUID();

    return db.transaction(async (tx) => {
      const row = await tx.orm.public.BusinessApplication.create({
        id,
        ownerId: input.ownerId,
        status: APPLICATION_STATUS.DRAFT,
        businessName: input.businessName,
        registrationNumber: input.registrationNumber,
        registrationExpiry: input.registrationExpiry,
        ownerName: input.ownerName,
        contactEmail: input.contactEmail,
        revision: 1,
        submittedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId: id,
        actorUserId: input.ownerId,
        status: APPLICATION_STATUS.DRAFT,
        createdAt: now,
      });
      return mapBusinessApplicationRow(row as Models.public_BusinessApplication);
    });
  }

  async updateDraft(
    applicationId: string,
    ownerId: number,
    input: BusinessDetails,
  ): Promise<BusinessApplicationEntity | null> {
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.BusinessApplication
        .where({ id: applicationId, ownerId, status: APPLICATION_STATUS.DRAFT })
        .forUpdate()
        .first();
      if (!existing) return null;

      const updated = await tx.orm.public.BusinessApplication
        .where({ id: applicationId })
        .update({ ...input, updatedAt: new Date() });
      return updated
        ? mapBusinessApplicationRow(updated as Models.public_BusinessApplication)
        : null;
    });
  }

  async findOwned(
    applicationId: string,
    ownerId: number,
  ): Promise<BusinessApplicationRecord | null> {
    const application = await db.orm.public.BusinessApplication
      .where({ id: applicationId, ownerId })
      .first();
    return application ? this.toRecord(application as Models.public_BusinessApplication) : null;
  }

  async listOwned(input: {
    ownerId: number;
    page: number;
    pageSize: number;
    filter: OwnedApplicationFilter;
    search?: string;
  }): Promise<OwnedApplicationPage> {
    const reviewStatuses = [
      APPLICATION_STATUS.SUBMITTED,
      APPLICATION_STATUS.PROCESSING,
      APPLICATION_STATUS.AI_REVIEWED,
      APPLICATION_STATUS.PROCESSING_FAILED,
    ];
    const statuses = input.filter === "VERIFIED"
      ? [APPLICATION_STATUS.APPROVED]
      : input.filter === "REJECTED"
        ? [APPLICATION_STATUS.REJECTED]
        : input.filter === "DRAFT"
          ? [APPLICATION_STATUS.DRAFT]
          : input.filter === "UNDER_REVIEW"
          ? reviewStatuses
          : [
            ...reviewStatuses,
            APPLICATION_STATUS.APPROVED,
            APPLICATION_STATUS.REJECTED,
          ];
    const searchPattern = input.search?.trim() ? `%${input.search.trim()}%` : null;
    const applyFilters = (filterStatuses: readonly ApplicationStatus[]) => {
      let query = db.orm.public.BusinessApplication
        .where({ ownerId: input.ownerId })
        .where((application) => application.status.in(filterStatuses));
      if (searchPattern) {
        query = query.where((application) => or(
          application.businessName.ilike(searchPattern),
          application.registrationNumber.ilike(searchPattern),
          application.ownerName.ilike(searchPattern),
          application.contactEmail.ilike(searchPattern),
        ));
      }
      return query;
    };
    const allStatuses = [...reviewStatuses, APPLICATION_STATUS.APPROVED, APPLICATION_STATUS.REJECTED];
    const [rows, totalResult, grouped] = await Promise.all([
      applyFilters(statuses)
        .orderBy([(application) => application.createdAt.desc(), (application) => application.id.desc()])
        .limit(input.pageSize)
        .offset((input.page - 1) * input.pageSize)
        .all(),
      applyFilters(statuses).aggregate((aggregate) => ({ total: aggregate.count() })),
      db.orm.public.BusinessApplication
        .where({ ownerId: input.ownerId })
        .where((application) => application.status.in(allStatuses))
        .groupBy("status")
        .aggregate((aggregate) => ({ total: aggregate.count() })),
    ]);
    const applications = await Promise.all(
      rows.map((row) => this.toRecord(row as Models.public_BusinessApplication)),
    );
    const statusCounts = { all: 0, review: 0, verified: 0, rejected: 0 };
    for (const row of grouped) {
      const count = Number(row.total);
      statusCounts.all += count;
      if (row.status === APPLICATION_STATUS.APPROVED) statusCounts.verified = count;
      else if (row.status === APPLICATION_STATUS.REJECTED) statusCounts.rejected = count;
      else statusCounts.review += count;
    }
    return {
      applications,
      total: Number(totalResult.total),
      statusCounts,
      page: input.page,
      pageSize: input.pageSize,
    };
  }

  async listForReview(input: {
    status?: ApplicationStatus;
    page: number;
    pageSize: number;
    search?: string;
  }): Promise<ReviewQueuePage> {
    const reviewStatuses: ApplicationStatus[] = [
      APPLICATION_STATUS.SUBMITTED,
      APPLICATION_STATUS.PROCESSING,
      APPLICATION_STATUS.AI_REVIEWED,
      APPLICATION_STATUS.APPROVED,
      APPLICATION_STATUS.REJECTED,
      APPLICATION_STATUS.PROCESSING_FAILED,
    ];
    const search = input.search?.trim();
    const searchPattern = search ? `%${search}%` : null;
    const applyFilters = (status?: ApplicationStatus) => {
      let query = db.orm.public.BusinessApplication;
      if (status) query = query.where({ status });
      else query = query.where((application) => application.status.in(reviewStatuses));
      if (searchPattern) {
        query = query.where((application) => or(
          application.businessName.ilike(searchPattern),
          application.registrationNumber.ilike(searchPattern),
          application.ownerName.ilike(searchPattern),
          application.contactEmail.ilike(searchPattern),
        ));
      }
      return query;
    };
    const [rowResult, totalResult, groupedStatusCounts] = await Promise.all([
      applyFilters(input.status)
        .orderBy([(application) => application.createdAt.desc(), (application) => application.id.desc()])
        .limit(input.pageSize)
        .offset((input.page - 1) * input.pageSize)
        .all(),
      applyFilters(input.status).aggregate((aggregate) => ({ total: aggregate.count() })),
      applyFilters().groupBy("status").aggregate((aggregate) => ({ total: aggregate.count() })),
    ]);
    const applications = await Promise.all(
      rowResult.map((row) => this.toRecord(row as Models.public_BusinessApplication)),
    );
    const statusCounts: Record<ApplicationStatus, number> = {
      [APPLICATION_STATUS.DRAFT]: 0,
      [APPLICATION_STATUS.SUBMITTED]: 0,
      [APPLICATION_STATUS.PROCESSING]: 0,
      [APPLICATION_STATUS.AI_REVIEWED]: 0,
      [APPLICATION_STATUS.APPROVED]: 0,
      [APPLICATION_STATUS.REJECTED]: 0,
      [APPLICATION_STATUS.PROCESSING_FAILED]: 0,
    };
    for (const item of groupedStatusCounts) statusCounts[item.status] = Number(item.total);
    const allStatusCount = reviewStatuses.reduce((total, status) => total + statusCounts[status]!, 0);
    return {
      applications,
      total: Number(totalResult.total),
      statusCounts: { ...statusCounts, ALL: allStatusCount },
      page: input.page,
      pageSize: input.pageSize,
    };
  }

  async findForReview(applicationId: string): Promise<BusinessApplicationRecord | null> {
    const application = await db.orm.public.BusinessApplication
      .where({ id: applicationId })
      .first();
    return application ? this.toRecord(application as Models.public_BusinessApplication) : null;
  }

  async recordAiReviewAuditEvent(input: AiReviewAuditEventInput): Promise<void> {
    await db.orm.public.AiReviewAuditEvent.create({
      id: randomUUID(),
      applicationId: input.applicationId,
      jobId: input.jobId,
      attempt: input.attempt,
      step: input.step,
      outcome: input.outcome,
      message: input.message,
      details: input.details ? input.details as unknown as JsonValue : null,
      createdAt: new Date(),
    });
  }

  async listAiReviewAuditEvents(
    applicationId: string,
    page: number,
    pageSize: number,
  ): Promise<AiReviewAuditPage | null> {
    const application = await db.orm.public.BusinessApplication.where({ id: applicationId }).first();
    if (!application) return null;

    const query = db.orm.public.AiReviewAuditEvent.where({ applicationId });
    const [rows, aggregate] = await Promise.all([
      query.orderBy([(event) => event.createdAt.desc(), (event) => event.id.desc()])
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .all(),
      db.orm.public.AiReviewAuditEvent.where({ applicationId })
        .aggregate((item) => ({ total: item.count() })),
    ]);

    return {
      events: rows.map((row) => ({
        id: row.id,
        applicationId: row.applicationId,
        jobId: row.jobId,
        attempt: row.attempt,
        step: row.step as AiReviewAuditEventInput["step"],
        outcome: row.outcome as AiReviewAuditEventInput["outcome"],
        message: row.message,
        details: row.details as AiReviewAuditPage["events"][number]["details"],
        createdAt: row.createdAt,
      })),
      total: Number(aggregate.total),
      page,
      pageSize,
    };
  }

  async createUpload(input: CreateUploadInput): Promise<ApplicationDocumentEntity> {
    return db.transaction(async (tx) => {
      const application = await tx.orm.public.BusinessApplication
        .where({
          id: input.applicationId,
          ownerId: input.ownerId,
          status: APPLICATION_STATUS.DRAFT,
        })
        .forUpdate()
        .first();
      if (!application) throw new ConflictError(ERROR_MESSAGES.APPLICATION_DRAFT_UNAVAILABLE);
      const document = await tx.orm.public.ApplicationDocument.create({
        id: input.id,
        applicationId: input.applicationId,
        objectKey: input.objectKey,
        originalFileName: input.originalFileName,
        contentType: input.contentType,
        sizeBytes: input.sizeBytes,
        checksum: null,
        status: DOCUMENT_STATUS.PENDING_UPLOAD,
        isCurrent: false,
        createdAt: new Date(),
        verifiedAt: null,
      });
      return mapApplicationDocumentRow(document as Models.public_ApplicationDocument);
    });
  }

  async markUploadReady(
    applicationId: string,
    ownerId: number,
    documentId: string,
    sizeBytes: number,
    checksum: string,
  ): Promise<{ document: ApplicationDocumentEntity; previousObjectKey: string | null } | null> {
    return db.transaction(async (tx) => {
      const application = await tx.orm.public.BusinessApplication
        .where({ id: applicationId, ownerId, status: APPLICATION_STATUS.DRAFT })
        .forUpdate()
        .first();
      if (!application) return null;

      const document = await tx.orm.public.ApplicationDocument
        .where({ id: documentId, applicationId, status: DOCUMENT_STATUS.PENDING_UPLOAD })
        .forUpdate()
        .first();
      if (!document) return null;

      const previous = await tx.orm.public.ApplicationDocument
        .where({ applicationId, isCurrent: true })
        .first();
      if (previous) {
        await tx.orm.public.ApplicationDocument
          .where({ id: previous.id })
          .update({ isCurrent: false });
      }

      const updated = await tx.orm.public.ApplicationDocument
        .where({ id: documentId })
        .update({
          sizeBytes,
          checksum,
          status: DOCUMENT_STATUS.READY,
          isCurrent: true,
          verifiedAt: new Date(),
        });
      if (!updated) return null;

      return {
        document: mapApplicationDocumentRow(updated as Models.public_ApplicationDocument),
        previousObjectKey: previous?.objectKey ?? null,
      };
    });
  }

  async findPendingUpload(
    applicationId: string,
    ownerId: number,
    documentId: string,
  ): Promise<ApplicationDocumentEntity | null> {
    const application = await db.orm.public.BusinessApplication
      .where({ id: applicationId, ownerId, status: APPLICATION_STATUS.DRAFT })
      .first();
    if (!application) return null;
    const document = await db.orm.public.ApplicationDocument
      .where({ id: documentId, applicationId, status: DOCUMENT_STATUS.PENDING_UPLOAD })
      .first();
    return document
      ? mapApplicationDocumentRow(document as Models.public_ApplicationDocument)
      : null;
  }

  async submit(
    applicationId: string,
    ownerId: number,
  ): Promise<BusinessApplicationEntity | null> {
    return db.transaction(async (tx) => {
      const application = await tx.orm.public.BusinessApplication
        .where({ id: applicationId, ownerId })
        .forUpdate()
        .first();
      if (
        !application ||
        !canTransitionApplication(application.status, APPLICATION_STATUS.SUBMITTED)
      ) return null;

      const document = await tx.orm.public.ApplicationDocument
        .where({
          applicationId,
          isCurrent: true,
          status: DOCUMENT_STATUS.READY,
        })
        .first();
      if (!document) return null;

      const now = new Date();
      const updated = await tx.orm.public.BusinessApplication
        .where({ id: applicationId })
        .update({
          status: APPLICATION_STATUS.SUBMITTED,
          submittedAt: now,
          updatedAt: now,
        });
      if (!updated) return null;

      const jobId = randomUUID();
      await tx.orm.public.VerificationJob.create({
        id: jobId,
        applicationId,
        status: VERIFICATION_JOB_STATUS.QUEUED,
        attempts: 0,
        lastErrorCode: null,
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId,
        actorUserId: ownerId,
        status: APPLICATION_STATUS.SUBMITTED,
        createdAt: now,
      });
      await tx.orm.public.OutboxEvent.create({
        id: randomUUID(),
        eventType: VERIFICATION_EVENT_TYPE.REQUESTED,
        payload: { jobId, applicationId },
        availableAt: now,
        lockedUntil: null,
        publishedAt: null,
        attempts: 0,
        lastError: null,
        createdAt: now,
      });

      return mapBusinessApplicationRow(updated as Models.public_BusinessApplication);
    });
  }

  async claimVerification(jobId: string, applicationId: string): Promise<number | null> {
    return db.transaction(async (tx) => {
      const job = await tx.orm.public.VerificationJob
        .where({ id: jobId, applicationId })
        .forUpdate()
        .first();
      if (
        !job ||
        (job.status !== VERIFICATION_JOB_STATUS.QUEUED &&
          job.status !== VERIFICATION_JOB_STATUS.PROCESSING)
      ) return null;

      const application = await tx.orm.public.BusinessApplication
        .where({ id: applicationId })
        .forUpdate()
        .first();
      if (
        !application ||
        (application.status !== APPLICATION_STATUS.SUBMITTED &&
          application.status !== APPLICATION_STATUS.PROCESSING)
      ) return null;

      const attempt = job.attempts + 1;
      const now = new Date();
      await tx.orm.public.VerificationJob.where({ id: jobId }).update({
        status: VERIFICATION_JOB_STATUS.PROCESSING,
        attempts: attempt,
        updatedAt: now,
      });
      if (application.status !== APPLICATION_STATUS.PROCESSING) {
        await tx.orm.public.BusinessApplication.where({ id: applicationId }).update({
          status: APPLICATION_STATUS.PROCESSING,
          updatedAt: now,
        });
        await tx.orm.public.ApplicationStatusEvent.create({
          id: randomUUID(),
          applicationId,
          actorUserId: null,
          status: APPLICATION_STATUS.PROCESSING,
          createdAt: now,
        });
      }
      return attempt;
    });
  }

  async saveVerificationResult(input: {
    applicationId: string;
    jobId: string;
    extractedFields: ExtractedBusinessFields;
    comparisons: FieldComparison[];
    aiFindings: AiReviewFindings;
    extractedText: string;
    ocrEngine: string;
    geminiModel: string;
  }): Promise<void> {
    await db.transaction(async (tx) => {
      const job = await tx.orm.public.VerificationJob
        .where({ id: input.jobId, applicationId: input.applicationId, status: VERIFICATION_JOB_STATUS.PROCESSING })
        .forUpdate()
        .first();
      if (!job) return;

      const existing = await tx.orm.public.ApplicationReview
        .where({ applicationId: input.applicationId })
        .first();
      const result = {
        extractedFields: input.extractedFields as unknown as JsonValue,
        comparisons: input.comparisons as unknown as JsonValue,
        aiFindings: input.aiFindings as unknown as JsonValue,
        extractedText: input.extractedText,
        ocrEngine: input.ocrEngine,
        geminiModel: input.geminiModel,
        createdAt: new Date(),
      };
      if (existing) {
        await tx.orm.public.ApplicationReview.where({ id: existing.id }).update(result);
      } else {
        await tx.orm.public.ApplicationReview.create({
          id: randomUUID(),
          applicationId: input.applicationId,
          ...result,
        });
      }

      const now = new Date();
      const aiCompleted = input.aiFindings.mode !== "UNAVAILABLE";
      const nextStatus = aiCompleted
        ? APPLICATION_STATUS.AI_REVIEWED
        : APPLICATION_STATUS.PROCESSING_FAILED;
      await tx.orm.public.BusinessApplication.where({ id: input.applicationId }).update({
        status: nextStatus,
        updatedAt: now,
      });
      await tx.orm.public.VerificationJob.where({ id: input.jobId }).update({
        status: aiCompleted ? VERIFICATION_JOB_STATUS.COMPLETED : VERIFICATION_JOB_STATUS.FAILED,
        lastErrorCode: aiCompleted ? null : "AI_ANALYSIS_UNAVAILABLE",
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId: input.applicationId,
        actorUserId: null,
        status: nextStatus,
        createdAt: now,
      });
      await tx.orm.public.AiReviewAuditEvent.create({
        id: randomUUID(),
        applicationId: input.applicationId,
        jobId: input.jobId,
        attempt: job.attempts,
        step: "REVIEW_SAVE",
        outcome: aiCompleted ? "COMPLETED" : "FAILED",
        message: aiCompleted ? "AI findings and field comparisons were saved." : "AI findings were unavailable; application marked as failed.",
        details: {
          recommendation: input.aiFindings.recommendation,
          mode: input.aiFindings.mode,
          comparisonCount: input.comparisons.length,
        },
        createdAt: now,
      });
    });
  }

  async failVerification(
    jobId: string,
    applicationId: string,
    errorCode: string,
    maxAttempts: number,
    retryAt: Date | null,
  ): Promise<void> {
    await db.transaction(async (tx) => {
      const job = await tx.orm.public.VerificationJob
        .where({ id: jobId, applicationId, status: VERIFICATION_JOB_STATUS.PROCESSING })
        .forUpdate()
        .first();
      if (!job) return;
      const now = new Date();
      const shouldRetry = retryAt !== null && job.attempts < maxAttempts;

      if (shouldRetry) {
        await tx.orm.public.VerificationJob.where({ id: jobId }).update({
          status: VERIFICATION_JOB_STATUS.QUEUED,
          lastErrorCode: errorCode,
          updatedAt: now,
        });
        await tx.orm.public.OutboxEvent.create({
          id: randomUUID(),
          eventType: VERIFICATION_EVENT_TYPE.REQUESTED,
          payload: { jobId, applicationId },
          availableAt: retryAt,
          lockedUntil: null,
          publishedAt: null,
          attempts: 0,
          lastError: null,
          createdAt: now,
        });
        await tx.orm.public.AiReviewAuditEvent.create({
          id: randomUUID(), applicationId, jobId, attempt: job.attempts,
          step: "VERIFICATION", outcome: "RETRY_SCHEDULED",
          message: "Verification failed and another attempt was scheduled.",
          details: { errorCode, retryAt: retryAt.toISOString(), maxAttempts }, createdAt: now,
        });
        return;
      }

      await tx.orm.public.VerificationJob.where({ id: jobId }).update({
        status: VERIFICATION_JOB_STATUS.FAILED,
        lastErrorCode: errorCode,
        updatedAt: now,
      });
      await tx.orm.public.BusinessApplication.where({ id: applicationId }).update({
        status: APPLICATION_STATUS.PROCESSING_FAILED,
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId,
        actorUserId: null,
        status: APPLICATION_STATUS.PROCESSING_FAILED,
        createdAt: now,
      });
      await tx.orm.public.OutboxEvent.create({
        id: randomUUID(),
        eventType: VERIFICATION_EVENT_TYPE.DEAD_LETTER,
        payload: { jobId, applicationId },
        availableAt: now,
        lockedUntil: null,
        publishedAt: null,
        attempts: 0,
        lastError: errorCode,
        createdAt: now,
      });
      await tx.orm.public.AiReviewAuditEvent.create({
        id: randomUUID(), applicationId, jobId, attempt: job.attempts,
        step: "VERIFICATION", outcome: "FAILED",
        message: "Verification reached a terminal failure and was moved to the dead-letter flow.",
        details: { errorCode, maxAttempts }, createdAt: now,
      });
    });
  }

  async retryVerification(applicationId: string, actorUserId: number): Promise<boolean> {
    return db.transaction(async (tx) => {
      const application = await tx.orm.public.BusinessApplication
        .where({ id: applicationId })
        .forUpdate()
        .first();
      if (!application) return false;
      const retryFailedJob = application.status === APPLICATION_STATUS.PROCESSING_FAILED;
      const rerunCompletedReview = application.status === APPLICATION_STATUS.AI_REVIEWED;
      if (!retryFailedJob && !rerunCompletedReview) return false;
      if (rerunCompletedReview) {
        const review = await tx.orm.public.ApplicationReview.where({ applicationId }).first();
        if (!review) return false;
      }
      const job = await tx.orm.public.VerificationJob
        .where({
          applicationId,
          status: retryFailedJob ? VERIFICATION_JOB_STATUS.FAILED : VERIFICATION_JOB_STATUS.COMPLETED,
        })
        .forUpdate()
        .first();
      if (!job) return false;

      const now = new Date();
      await tx.orm.public.VerificationJob.where({ id: job.id }).update({
        status: VERIFICATION_JOB_STATUS.QUEUED,
        attempts: 0,
        lastErrorCode: null,
        updatedAt: now,
      });
      await tx.orm.public.BusinessApplication.where({ id: applicationId }).update({
        status: APPLICATION_STATUS.PROCESSING,
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId,
        actorUserId,
        status: APPLICATION_STATUS.PROCESSING,
        createdAt: now,
      });
      await tx.orm.public.OutboxEvent.create({
        id: randomUUID(),
        eventType: VERIFICATION_EVENT_TYPE.REQUESTED,
        payload: { jobId: job.id, applicationId },
        availableAt: now,
        lockedUntil: null,
        publishedAt: null,
        attempts: 0,
        lastError: null,
        createdAt: now,
      });
      return true;
    });
  }

  async decide(
    applicationId: string,
    reviewerId: number,
    outcome: DecisionOutcome,
    reason: string,
  ): Promise<BusinessApplicationEntity | null> {
    const nextStatus = outcome === DECISION_OUTCOME.APPROVED
      ? APPLICATION_STATUS.APPROVED
      : APPLICATION_STATUS.REJECTED;

    return db.transaction(async (tx) => {
      const application = await tx.orm.public.BusinessApplication
        .where({ id: applicationId })
        .forUpdate()
        .first();
      if (!application || !canTransitionApplication(application.status, nextStatus)) {
        return null;
      }

      const now = new Date();
      await tx.orm.public.ApplicationDecision.create({
        id: randomUUID(),
        applicationId,
        reviewerId,
        outcome,
        reason: reason || null,
        createdAt: now,
      });
      const updated = await tx.orm.public.BusinessApplication.where({ id: applicationId }).update({
        status: nextStatus,
        updatedAt: now,
      });
      await tx.orm.public.ApplicationStatusEvent.create({
        id: randomUUID(),
        applicationId,
        actorUserId: reviewerId,
        status: nextStatus,
        createdAt: now,
      });
      return updated
        ? mapBusinessApplicationRow(updated as Models.public_BusinessApplication)
        : null;
    });
  }

  async claimOutboxEvent(): Promise<{
    id: string;
    eventType: VerificationEventType;
    payload: VerificationJobPayload;
    attempts: number;
  } | null> {
    return db.transaction(async (tx) => {
      const now = new Date();
      const event = await tx.orm.public.OutboxEvent
        .where((row) => row.publishedAt.isNull())
        .where((row) => row.availableAt.lte(now))
        .where((row) => row.lockedUntil.isNull())
        .orderBy((row) => row.createdAt.asc())
        .forUpdate({ skipLocked: true })
        .first();
      if (!event) {
        const expiredLock = await tx.orm.public.OutboxEvent
          .where((row) => row.publishedAt.isNull())
          .where((row) => row.availableAt.lte(now))
          .where((row) => row.lockedUntil.lte(now))
          .orderBy((row) => row.createdAt.asc())
          .forUpdate({ skipLocked: true })
          .first();
        if (!expiredLock) return null;
        const lockedUntil = new Date(now.getTime() + 30_000);
        await tx.orm.public.OutboxEvent.where({ id: expiredLock.id }).update({
          lockedUntil,
          attempts: expiredLock.attempts + 1,
        });
        return {
          id: expiredLock.id,
          eventType: expiredLock.eventType as VerificationEventType,
          payload: outboxPayloadSchema.parse(expiredLock.payload),
          attempts: expiredLock.attempts + 1,
        };
      }
      const lockedUntil = new Date(now.getTime() + 30_000);
      await tx.orm.public.OutboxEvent.where({ id: event.id }).update({
        lockedUntil,
        attempts: event.attempts + 1,
      });
      return {
        id: event.id,
        eventType: event.eventType as VerificationEventType,
        payload: outboxPayloadSchema.parse(event.payload),
        attempts: event.attempts + 1,
      };
    });
  }

  async markOutboxPublished(id: string): Promise<void> {
    await db.orm.public.OutboxEvent.where({ id }).update({
      publishedAt: new Date(),
      lockedUntil: null,
      lastError: null,
    });
  }

  async markOutboxFailed(
    id: string,
    availableAt: Date,
    errorCode: string,
  ): Promise<void> {
    await db.orm.public.OutboxEvent.where({ id }).update({
      availableAt,
      lockedUntil: null,
      lastError: errorCode,
    });
  }

  private async toRecord(
    row: Models.public_BusinessApplication,
  ): Promise<BusinessApplicationRecord> {
    const [documents, events, review, decision, job, documentCountResult] = await Promise.all([
      db.orm.public.ApplicationDocument
        .where({ applicationId: row.id, isCurrent: true, status: DOCUMENT_STATUS.READY })
        .orderBy((document) => document.createdAt.desc())
        .limit(1)
        .all(),
      db.orm.public.ApplicationStatusEvent
        .where({ applicationId: row.id })
        .orderBy((event) => event.createdAt.asc())
        .all(),
      db.orm.public.ApplicationReview.where({ applicationId: row.id }).first(),
      db.orm.public.ApplicationDecision.where({ applicationId: row.id }).first(),
      db.orm.public.VerificationJob.where({ applicationId: row.id }).first(),
      db.orm.public.ApplicationDocument
        .where({ applicationId: row.id, status: DOCUMENT_STATUS.READY, isCurrent: true })
        .aggregate((aggregate) => ({ total: aggregate.count() })),
    ]);
    const selectedDocument = documents[0] ?? null;
    const storedAiFindings = review?.aiFindings;
    const legacyAiUnavailable = row.status === APPLICATION_STATUS.AI_REVIEWED
      && typeof storedAiFindings === "object" && storedAiFindings !== null
      && "mode" in storedAiFindings && storedAiFindings.mode === "UNAVAILABLE";
    const application = mapBusinessApplicationRow(row);

    return {
      application: legacyAiUnavailable
        ? { ...application, status: APPLICATION_STATUS.PROCESSING_FAILED }
        : application,
      document: selectedDocument
        ? mapApplicationDocumentRow(selectedDocument as Models.public_ApplicationDocument)
        : null,
      documentCount: Number(documentCountResult.total),
      history: events.map((event) => ({ status: event.status, createdAt: event.createdAt })),
      review: review
        ? {
            extractedFields: extractedFieldsSchema.parse(review.extractedFields),
            comparisons: fieldComparisonSchema.array().parse(review.comparisons),
            aiFindings: aiReviewFindingsSchema.parse(review.aiFindings),
            extractedText: review.extractedText,
            ocrEngine: review.ocrEngine,
            geminiModel: review.geminiModel,
          }
        : null,
      decision: decision
        ? {
            outcome: decision.outcome,
            reviewerId: decision.reviewerId,
            reason: decision.reason,
            createdAt: decision.createdAt,
          }
        : null,
      job: job
        ? {
            status: legacyAiUnavailable ? VERIFICATION_JOB_STATUS.FAILED : job.status,
            attempts: job.attempts,
            lastErrorCode: legacyAiUnavailable ? "AI_ANALYSIS_UNAVAILABLE" : job.lastErrorCode,
          }
        : null,
    };
  }
}
