export interface UploadPolicy {
  url: string;
  fields: Record<string, string>;
  expiresInSeconds: number;
}

export interface VerifiedStoredObject {
  sizeBytes: number;
  checksum: string;
  body: Buffer;
}

export interface IObjectStorageService {
  createUploadPolicy(input: {
    objectKey: string;
    contentType: string;
    maxBytes: number;
  }): Promise<UploadPolicy>;
  verifyUploadedObject(input: {
    objectKey: string;
    contentType: string;
    expectedSizeBytes: number;
    maxBytes: number;
  }): Promise<VerifiedStoredObject>;
  createDownloadUrl(objectKey: string): Promise<string>;
  getObject(objectKey: string): Promise<Buffer>;
  deleteObject(objectKey: string): Promise<void>;
}
