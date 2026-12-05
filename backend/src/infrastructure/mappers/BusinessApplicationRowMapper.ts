import type { Models } from "../../../prisma/contract.js";
import { BusinessApplicationEntity } from "../../domain/entities/BusinessApplication.js";
import { ApplicationDocumentEntity } from "../../domain/entities/ApplicationDocument.js";

export function mapBusinessApplicationRow(
  row: Models.public_BusinessApplication,
): BusinessApplicationEntity {
  return new BusinessApplicationEntity({
    id: row.id,
    ownerId: row.ownerId,
    status: row.status,
    businessName: row.businessName,
    registrationNumber: row.registrationNumber,
    registrationExpiry: row.registrationExpiry,
    ownerName: row.ownerName,
    contactEmail: row.contactEmail,
    revision: row.revision,
    submittedAt: row.submittedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function mapApplicationDocumentRow(
  row: Models.public_ApplicationDocument,
): ApplicationDocumentEntity {
  return new ApplicationDocumentEntity({
    id: row.id,
    applicationId: row.applicationId,
    objectKey: row.objectKey,
    originalFileName: row.originalFileName,
    contentType: row.contentType,
    sizeBytes: row.sizeBytes,
    checksum: row.checksum,
    status: row.status,
    isCurrent: row.isCurrent,
    createdAt: row.createdAt,
    verifiedAt: row.verifiedAt,
  });
}
