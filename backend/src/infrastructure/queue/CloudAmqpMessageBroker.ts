import { connect, type ChannelModel, type ConfirmChannel, type ConsumeMessage } from "amqplib";
import { injectable } from "inversify";
import type { VerificationJobPayload } from "../../domain/repositories/IBusinessApplicationRepository.js";
import { outboxPayloadSchema } from "../../shared/validators/kyb/kybSchemas.js";
import { env } from "../config/env.js";

const EXCHANGE = "kyb.verification";
const VERIFICATION_QUEUE = "kyb.verification.jobs";
const DEAD_LETTER_QUEUE = "kyb.verification.dlq";

@injectable()
export class CloudAmqpMessageBroker {
  private channel: ConfirmChannel | null = null;
  private connection: ChannelModel | null = null;

  async connect(): Promise<void> {
    if (!env.cloudAmqp.url || env.cloudAmqp.url.includes("replace-with")) {
      throw new Error("CLOUDAMQP_URL_NOT_CONFIGURED");
    }
    const connection = await connect(env.cloudAmqp.url);
    const channel = await connection.createConfirmChannel();
    await channel.assertExchange(EXCHANGE, "direct", { durable: true });
    await channel.assertQueue(DEAD_LETTER_QUEUE, { durable: true });
    await channel.bindQueue(DEAD_LETTER_QUEUE, EXCHANGE, "dead-letter");
    await channel.assertQueue(VERIFICATION_QUEUE, {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": EXCHANGE,
        "x-dead-letter-routing-key": "dead-letter",
      },
    });
    await channel.bindQueue(VERIFICATION_QUEUE, EXCHANGE, "verification");
    channel.prefetch(env.kyb.queuePrefetch);
    this.channel = channel;
    this.connection = connection;
  }

  async publish(eventType: string, payload: VerificationJobPayload): Promise<void> {
    const channel = this.requireChannel();
    const routingKey = eventType === "VERIFICATION_DEAD_LETTER" ? "dead-letter" : "verification";
    await new Promise<void>((resolve, reject) => {
      channel.publish(
        EXCHANGE,
        routingKey,
        Buffer.from(JSON.stringify(payload)),
        {
          persistent: true,
          contentType: "application/json",
          type: eventType,
          messageId: payload.jobId,
        },
        (error) => error ? reject(error) : resolve(),
      );
    });
  }

  async consume(handler: (job: VerificationJobPayload) => Promise<void>): Promise<void> {
    const channel = this.requireChannel();
    await channel.consume(VERIFICATION_QUEUE, (message) => {
      if (message) void this.handleMessage(channel, message, handler);
    }, { noAck: false });
  }

  async close(): Promise<void> {
    if (!this.channel && !this.connection) return;
    const channel = this.channel;
    const connection = this.connection;
    this.channel = null;
    this.connection = null;
    if (channel) await channel.close();
    if (connection) await connection.close();
  }

  private async handleMessage(
    channel: ConfirmChannel,
    message: ConsumeMessage,
    handler: (job: VerificationJobPayload) => Promise<void>,
  ): Promise<void> {
    try {
      const parsed = outboxPayloadSchema.parse(JSON.parse(message.content.toString("utf8")));
      await handler(parsed);
      channel.ack(message);
    } catch {
      // Invalid or unrecordable deliveries are moved to the durable DLQ.
      channel.nack(message, false, false);
    }
  }

  private requireChannel(): ConfirmChannel {
    if (!this.channel) throw new Error("CLOUDAMQP_NOT_CONNECTED");
    return this.channel;
  }
}
