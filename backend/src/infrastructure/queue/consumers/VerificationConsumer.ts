import type { ConsumeMessage } from "amqplib";
import { outboxPayloadSchema } from "../../../shared/validators/kyb/kybSchemas.js";
import { CloudAmqpMessageBroker } from "../CloudAmqpMessageBroker.js";
import { RABBITMQ_QUEUES } from "../rabbitMqConstants.js";
import type { IBusinessVerificationWorker } from "../../../applications/interface/services/IBusinessVerificationWorker.js";
import type { VerificationJobPayload } from "../../../domain/repositories/IBusinessApplicationRepository.js";
import { logger } from "../../../shared/utils/logger.js";

export class VerificationConsumer {
  constructor(
    private readonly broker: CloudAmqpMessageBroker,
    private readonly worker: IBusinessVerificationWorker,
  ) {}

  async start(): Promise<void> {
    const channel = this.broker.getChannel();
    logger.debug("Starting verification queue consumer", {
      queue: RABBITMQ_QUEUES.VERIFICATION,
    });
    await channel.consume(RABBITMQ_QUEUES.VERIFICATION, (message) => {
      if (message) void this.handleMessage(message);
    }, { noAck: false });
    logger.debug("Verification queue consumer is listening", {
      queue: RABBITMQ_QUEUES.VERIFICATION,
    });
  }

  private async handleMessage(message: ConsumeMessage): Promise<void> {
    const channel = this.broker.getChannel();
    try {
      logger.debug("Verification queue message received", {
        messageBytes: message.content.length,
      });
      const payload: VerificationJobPayload = outboxPayloadSchema.parse(
        JSON.parse(message.content.toString("utf8")),
      );
      logger.debug("Verification queue message parsed", {
        applicationId: payload.applicationId,
        jobId: payload.jobId,
      });
      await this.worker.process(payload);
      channel.ack(message);
      logger.debug("Verification queue message acknowledged", {
        applicationId: payload.applicationId,
        jobId: payload.jobId,
      });
    } catch (error) {
      logger.error("Verification queue message failed; sending to dead-letter queue", {
        errorType: error instanceof Error ? error.name : "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      // If it failed to process it will pass to the DLQ 
      channel.nack(message, false, false);
    }
  }
}
