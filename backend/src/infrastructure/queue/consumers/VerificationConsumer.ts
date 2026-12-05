import type { ConsumeMessage } from "amqplib";
import { outboxPayloadSchema } from "../../../shared/validators/kyb/kybSchemas.js";
import { CloudAmqpMessageBroker } from "../CloudAmqpMessageBroker.js";
import { RABBITMQ_QUEUES } from "../rabbitMqConstants.js";
import type { IBusinessVerificationWorker } from "../../../applications/interface/services/IBusinessVerificationWorker.js";
import type { VerificationJobPayload } from "../../../domain/repositories/IBusinessApplicationRepository.js";

export class VerificationConsumer {
  constructor(
    private readonly broker: CloudAmqpMessageBroker,
    private readonly worker: IBusinessVerificationWorker,
  ) {}

  async start(): Promise<void> {
    const channel = this.broker.getChannel();
    console.log("[KYB FLOW] Listening for verification jobs", {
      queue: RABBITMQ_QUEUES.VERIFICATION,
    });
    await channel.consume(RABBITMQ_QUEUES.VERIFICATION, (message) => {
      if (message) void this.handleMessage(message);
    }, { noAck: false });
  }

  private async handleMessage(message: ConsumeMessage): Promise<void> {
    const channel = this.broker.getChannel();
    try {
      console.log("[KYB FLOW] Verification message received", {
        messageBytes: message.content.length,
      });
      const payload: VerificationJobPayload = outboxPayloadSchema.parse(
        JSON.parse(message.content.toString("utf8")),
      );
      console.log("[KYB FLOW] Verification message parsed", {
        applicationId: payload.applicationId,
        jobId: payload.jobId,
      });
      await this.worker.process(payload);
      channel.ack(message);
      console.log("[KYB FLOW] Verification message acknowledged", {
        applicationId: payload.applicationId,
        jobId: payload.jobId,
      });
    } catch (error) {
      console.log("[KYB FLOW] Verification message failed; sending to DLQ", {
        error: error instanceof Error ? error.message : String(error),
      });
      // If it failed to process it will pass to the DLQ 
      channel.nack(message, false, false);
    }
  }
}
