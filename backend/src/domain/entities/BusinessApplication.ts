import type {
  ApplicationStatus,
  BusinessDetails,
} from "../types/application.types.js";

export interface BusinessApplicationProps extends BusinessDetails {
  id: string;
  ownerId: number;
  status: ApplicationStatus;
  revision: number;
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class BusinessApplicationEntity {
  readonly id: string;
  readonly ownerId: number;
  readonly status: ApplicationStatus;
  readonly businessName: string;
  readonly registrationNumber: string;
  readonly registrationExpiry: string;
  readonly ownerName: string;
  readonly contactEmail: string;
  readonly revision: number;
  readonly submittedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: BusinessApplicationProps) {
    this.id = props.id;
    this.ownerId = props.ownerId;
    this.status = props.status;
    this.businessName = props.businessName;
    this.registrationNumber = props.registrationNumber;
    this.registrationExpiry = props.registrationExpiry;
    this.ownerName = props.ownerName;
    this.contactEmail = props.contactEmail;
    this.revision = props.revision;
    this.submittedAt = props.submittedAt;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
