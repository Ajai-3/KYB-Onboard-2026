import "reflect-metadata";
import { db, connectDatabase } from "../infrastructure/config/db.js";
import { env } from "../infrastructure/config/env.js";
import { logger } from "../shared/utils/logger.js";
import { hashPassword } from "../shared/utils/passwordHelper.js";
import type { ApplicationStatus } from "../domain/types/application.types.js";

const demoRows = [
  { key: "northstar", business: "Northstar Logistics", registration: "NORTHSTAR000000000001", owner: "Aarav Mehta", email: "aarav@northstar.example", status: "APPROVED" as const, daysAgo: 12 },
  { key: "cedar", business: "Cedar & Stone Trading", registration: "CEDARSTONE00000000001", owner: "Mira Shah", email: "mira@cedarstone.example", status: "REJECTED" as const, daysAgo: 9 },
  { key: "bluepeak", business: "Bluepeak Analytics", registration: "BLUEPEAK0000000000001", owner: "Rohan Iyer", email: "rohan@bluepeak.example", status: "AI_REVIEWED" as const, daysAgo: 4 },
  { key: "harbor", business: "Harborlight Foods", registration: "HARBORLIGHT00000000001", owner: "Anika Rao", email: "anika@harborlight.example", status: "PROCESSING" as const, daysAgo: 2 },
  { key: "greenfield", business: "Greenfield Materials", registration: "GREENFIELD000000000001", owner: "Kabir Nair", email: "kabir@greenfield.example", status: "SUBMITTED" as const, daysAgo: 1 },
] as const;

const mockFindings = {
  documentType: "Certificate of business registration",
  expectedDocument: true,
  missingFields: [],
  inconsistencies: [],
  suspiciousSignals: [],
  summary: "Demo review: submitted business details were compared with the provided registration information.",
  recommendation: "CLEAR",
  authenticityDisclaimer: "This seeded example is for demonstration only. A human reviewer makes the final decision.",
  mode: "MOCK",
};

const comparisonFields = ["businessName", "registrationNumber", "registrationExpiry", "ownerName", "contactEmail"] as const;

async function getOrCreateDemoUser(input: { name: string; email: string }) {
  const existing = await db.orm.public.User.where({ email: input.email }).first();
  if (existing) return existing;
  return db.orm.public.User.create({
    name: input.name,
    email: input.email,
    password: await hashPassword("Demo-only-password-never-use-to-login"),
    role: "USER",
    status: "ACTIVE",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

async function seedDemoApplications(): Promise<void> {
  if (!env.kyb.adminEmail) {
    throw new Error("Set KYB_ADMIN_EMAIL to the seeded admin account before adding demo decisions");
  }

  await connectDatabase();
  const reviewer = await db.orm.public.User.where({ email: env.kyb.adminEmail.trim().toLowerCase() }).first();
  if (!reviewer || reviewer.role !== "ADMIN") {
    throw new Error("The configured KYB_ADMIN_EMAIL must already exist as an admin");
  }

  let createdCount = 0;
  for (const [rowIndex, row] of demoRows.entries()) {
    const suffix = String(rowIndex + 1).padStart(12, "0");
    const applicationId = `7b8a0000-0000-4000-8000-${suffix}`;
    const existing = await db.orm.public.BusinessApplication.where({ id: applicationId }).first();
    if (existing) continue;

    const owner = await getOrCreateDemoUser({ name: row.owner, email: row.email });
    const now = new Date(Date.now() - row.daysAgo * 24 * 60 * 60 * 1000);
    const registrationExpiry = `${new Date().getFullYear() + 2}-12-31`;
    await db.transaction(async (tx) => {
      await tx.orm.public.BusinessApplication.create({
        id: applicationId,
        ownerId: owner.id,
        status: row.status,
        businessName: row.business,
        registrationNumber: row.registration,
        registrationExpiry,
        ownerName: row.owner,
        contactEmail: row.email,
        revision: 1,
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
      });

      const historyStatuses: ApplicationStatus[] = row.status === "APPROVED" || row.status === "REJECTED"
        ? ["SUBMITTED", "PROCESSING", "AI_REVIEWED", row.status]
        : row.status === "AI_REVIEWED"
          ? ["SUBMITTED", "PROCESSING", "AI_REVIEWED"]
          : row.status === "PROCESSING"
            ? ["SUBMITTED", "PROCESSING"]
            : ["SUBMITTED"];
      for (const [index, status] of historyStatuses.entries()) {
        await tx.orm.public.ApplicationStatusEvent.create({
          id: `7b8a1000-0000-4000-8000-${String((rowIndex + 1) * 10 + index).padStart(12, "0")}`,
          applicationId,
          actorUserId: index === 0 ? owner.id : index === historyStatuses.length - 1 && (row.status === "APPROVED" || row.status === "REJECTED") ? reviewer.id : null,
          status,
          createdAt: new Date(now.getTime() + index * 60_000),
        });
      }

      if (row.status === "APPROVED" || row.status === "REJECTED") {
        await tx.orm.public.ApplicationDecision.create({
          id: `7b8a2000-0000-4000-8000-${suffix}`,
          applicationId,
          reviewerId: reviewer.id,
          outcome: row.status,
          createdAt: new Date(now.getTime() + 3 * 60_000),
        });
      }

      if (row.status === "APPROVED" || row.status === "REJECTED" || row.status === "AI_REVIEWED") {
        const values = {
          businessName: row.business,
          registrationNumber: row.registration,
          registrationExpiry,
          ownerName: row.owner,
          contactEmail: row.email,
        };
        await tx.orm.public.ApplicationReview.create({
          id: `7b8a3000-0000-4000-8000-${suffix}`,
          applicationId,
          extractedFields: { ...values, registeredAddress: null, incorporationDate: null },
          comparisons: comparisonFields.map((field) => ({ field, result: "MATCH", submittedValue: values[field], extractedValue: values[field] })),
          aiFindings: row.status === "REJECTED"
            ? { ...mockFindings, recommendation: "NEEDS_ATTENTION", inconsistencies: [{ field: "Registration status", explanation: "Demo-only example: the record needs additional evidence." }], summary: "Demo review: additional evidence is needed before approval." }
            : mockFindings,
          extractedText: `Demo seed record for ${row.business}. No real document was uploaded.`,
          ocrEngine: "Demo seed",
          geminiModel: "Mock mode",
          createdAt: new Date(now.getTime() + 2 * 60_000),
        });
      }

      if (row.status === "PROCESSING" || row.status === "SUBMITTED") {
        await tx.orm.public.VerificationJob.create({
          id: `7b8a4000-0000-4000-8000-${suffix}`,
          applicationId,
          status: row.status === "PROCESSING" ? "PROCESSING" : "QUEUED",
          attempts: row.status === "PROCESSING" ? 1 : 0,
          lastErrorCode: null,
          updatedAt: now,
        });
      }
    });
    createdCount += 1;
  }

  logger.info("Demo applications are ready", {
    added: createdCount,
    alreadyPresent: demoRows.length - createdCount,
  });
}

void seedDemoApplications()
  .catch((error: unknown) => {
    logger.error("Demo application seed failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
