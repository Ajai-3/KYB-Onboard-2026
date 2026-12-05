import { createHash } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { injectable } from "inversify";
import type { IObjectStorageService } from "../../applications/interface/services/IObjectStorageService.js";
import { STORAGE_ERROR_CODES } from "../../shared/constants/storageErrorCodes.js";
import { env } from "../config/env.js";

@injectable()
export class S3ObjectStorageService implements IObjectStorageService {
  private readonly client = new S3Client({
    region: env.s3.region,
    ...(env.s3.endpoint ? { endpoint: env.s3.endpoint } : {}),
    forcePathStyle: env.s3.forcePathStyle,
    ...(env.s3.accessKeyId && env.s3.secretAccessKey
      ? {
          credentials: {
            accessKeyId: env.s3.accessKeyId,
            secretAccessKey: env.s3.secretAccessKey,
          },
        }
      : {}),
  });

  async createUploadPolicy(input: {
    objectKey: string;
    contentType: string;
    maxBytes: number;
  }): Promise<{ url: string; fields: Record<string, string>; expiresInSeconds: number }> {
    const bucket = this.requireBucket();
    const policy = await createPresignedPost(this.client, {
      Bucket: bucket,
      Key: input.objectKey,
      Expires: env.s3.uploadUrlExpiresInSeconds,
      Fields: { "Content-Type": input.contentType },
      Conditions: [
        ["content-length-range", 1, input.maxBytes],
        ["eq", "$Content-Type", input.contentType],
      ],
    });

    return {
      url: policy.url,
      fields: policy.fields,
      expiresInSeconds: env.s3.uploadUrlExpiresInSeconds,
    };
  }

  async verifyUploadedObject(input: {
    objectKey: string;
    contentType: string;
    expectedSizeBytes: number;
    maxBytes: number;
  }): Promise<{ sizeBytes: number; checksum: string; body: Buffer }> {
    const bucket = this.requireBucket();
    const head = await this.client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: input.objectKey }),
    );
    const sizeBytes = head.ContentLength ?? 0;
    if (
      sizeBytes <= 0 ||
      sizeBytes > input.maxBytes ||
      sizeBytes !== input.expectedSizeBytes ||
      head.ContentType !== input.contentType
    ) {
      throw new Error(STORAGE_ERROR_CODES.UPLOAD_METADATA_MISMATCH);
    }

    const response = await this.client.send(
      new GetObjectCommand({ Bucket: bucket, Key: input.objectKey }),
    );
    if (!response.Body) throw new Error(STORAGE_ERROR_CODES.UPLOAD_OBJECT_EMPTY);
    const body = Buffer.from(await response.Body.transformToByteArray());
    if (body.byteLength !== sizeBytes) throw new Error(STORAGE_ERROR_CODES.UPLOAD_SIZE_MISMATCH);

    return {
      sizeBytes,
      checksum: createHash("sha256").update(body).digest("hex"),
      body,
    };
  }

  async createDownloadUrl(objectKey: string): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.requireBucket(), Key: objectKey }),
      { expiresIn: env.s3.downloadUrlExpiresInSeconds },
    );
  }

  async getObject(objectKey: string): Promise<Buffer> {
    const response = await this.client.send(
      new GetObjectCommand({ Bucket: this.requireBucket(), Key: objectKey }),
    );
    if (!response.Body) throw new Error(STORAGE_ERROR_CODES.DOCUMENT_OBJECT_EMPTY);
    return Buffer.from(await response.Body.transformToByteArray());
  }

  async deleteObject(objectKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.requireBucket(), Key: objectKey }),
    );
  }

  private requireBucket(): string {
    if (!env.s3.bucket || env.s3.bucket.startsWith("replace-with-")) {
      throw new Error(STORAGE_ERROR_CODES.S3_BUCKET_NOT_CONFIGURED);
    }
    return env.s3.bucket;
  }
}
