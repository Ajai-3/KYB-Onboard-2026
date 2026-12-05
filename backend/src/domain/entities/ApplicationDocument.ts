import type { ApplicationDocumentStatus } from "../types/application.types.js";

export interface ApplicationDocumentProps {
  id: string;
  applicationId: string;
  objectKey: string;
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
  checksum: string | null;
  status: ApplicationDocumentStatus;
  isCurrent: boolean;
  createdAt: Date;
  verifiedAt: Date | null;
}

export class ApplicationDocumentEntity {
  readonly id: string;
  readonly applicationId: string;
  readonly objectKey: string;
  readonly originalFileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
  readonly checksum: string | null;
  readonly status: ApplicationDocumentStatus;
  readonly isCurrent: boolean;
  readonly createdAt: Date;
  readonly verifiedAt: Date | null;

  constructor(props: ApplicationDocumentProps) {
    this.id = props.id;
    this.applicationId = props.applicationId;
    this.objectKey = props.objectKey;
    this.originalFileName = props.originalFileName;
    this.contentType = props.contentType;
    this.sizeBytes = props.sizeBytes;
    this.checksum = props.checksum;
    this.status = props.status;
    this.isCurrent = props.isCurrent;
    this.createdAt = props.createdAt;
    this.verifiedAt = props.verifiedAt;
  }
}
