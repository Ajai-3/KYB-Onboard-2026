import type { ConsumeMessage } from "amqplib";
import { RABBITMQ_QUEUES } from "../rabbitMqConstants.js";
import { CloudAmqpMessageBroker } from "../CloudAmqpMessageBroker.js";
import { outboxPayloadSchema } from "../../../shared/validators/kyb/kybSchemas.js";
import type { VerificationJobPayload } from "../../../domain/repositories/IBusinessApplicationRepository.js";

export type DeadLetterHandler = (
  payload: VerificationJobPayload,
  message: ConsumeMessage,
) => Promise<void>;

export class DeadLetterConsumer {
  constructor(private readonly broker: CloudAmqpMessageBroker) {}

  async start(handler: DeadLetterHandler): Promise<void> {
    const channel = this.broker.getChannel();
    await channel.consume(RABBITMQ_QUEUES.DEAD_LETTER, (message) => {
      if (message) void this.handleMessage(message, handler);
    }, { noAck: false });
  }

  private async handleMessage(message: ConsumeMessage, handler: DeadLetterHandler): Promise<void> {
    const channel = this.broker.getChannel();
    try {
      const payload = outboxPayloadSchema.parse(JSON.parse(message.content.toString("utf8")));
      await handler(payload, message);
      channel.ack(message);
    } catch {
      // Keep a DLQ message available if its handler cannot process it.
      channel.nack(message, false, true);
    }
  }
}
