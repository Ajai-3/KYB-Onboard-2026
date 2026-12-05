import { env } from "../config/env.js";
import { injectable } from "inversify";
import { connect, type ChannelModel, type ConfirmChannel } from "amqplib";
import type { VerificationJobPayload } from "../../domain/repositories/IBusinessApplicationRepository.js";
import { VERIFICATION_EVENT_TYPE, type VerificationEventType } from "../../domain/types/application.types.js";
import {
  QUEUE_ERROR_CODES,
  RABBITMQ_EXCHANGE,
  RABBITMQ_QUEUES,
  RABBITMQ_ROUTING_KEYS,
} from "./rabbitMqConstants.js";

@injectable()
export class CloudAmqpMessageBroker {
  private channel: ConfirmChannel | null = null;
  private connection: ChannelModel | null = null;

  async connect(): Promise<void> {
    if (!env.cloudAmqp.url || env.cloudAmqp.url.includes("replace-with")) {
      throw new Error(QUEUE_ERROR_CODES.CLOUDAMQP_URL_NOT_CONFIGURED);
    }
    const connection = await connect(env.cloudAmqp.url);
    const channel = await connection.createConfirmChannel();
    await channel.assertExchange(RABBITMQ_EXCHANGE, "direct", { durable: true });
    await channel.assertQueue(RABBITMQ_QUEUES.DEAD_LETTER, { durable: true });
    await channel.bindQueue(RABBITMQ_QUEUES.DEAD_LETTER, RABBITMQ_EXCHANGE, RABBITMQ_ROUTING_KEYS.DEAD_LETTER);
    await channel.assertQueue(RABBITMQ_QUEUES.VERIFICATION, {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": RABBITMQ_EXCHANGE,
        "x-dead-letter-routing-key": RABBITMQ_ROUTING_KEYS.DEAD_LETTER,
      },
    });
    await channel.bindQueue(RABBITMQ_QUEUES.VERIFICATION, RABBITMQ_EXCHANGE, RABBITMQ_ROUTING_KEYS.VERIFICATION);
    channel.prefetch(env.kyb.queuePrefetch);
    this.channel = channel;
    this.connection = connection;
  }

  async publish(eventType: VerificationEventType, payload: VerificationJobPayload): Promise<void> {
    const channel = this.requireChannel();
    const routingKey = eventType === VERIFICATION_EVENT_TYPE.DEAD_LETTER
      ? RABBITMQ_ROUTING_KEYS.DEAD_LETTER
      : RABBITMQ_ROUTING_KEYS.VERIFICATION;
    await new Promise<void>((resolve, reject) => {
      channel.publish(
        RABBITMQ_EXCHANGE,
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

  getChannel(): ConfirmChannel {
    return this.requireChannel();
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

  private requireChannel(): ConfirmChannel {
    if (!this.channel) throw new Error(QUEUE_ERROR_CODES.CLOUDAMQP_NOT_CONNECTED);
    return this.channel;
  }
}
