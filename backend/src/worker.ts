import "reflect-metadata";
import { logger } from "./shared/utils/logger.js";
import { env } from "./infrastructure/config/env.js";
import { TYPES } from "./infrastructure/invercify/types.js";
import { connectDatabase, db } from "./infrastructure/config/db.js";
import { container } from "./infrastructure/invercify/invercify.config.js";
import { CloudAmqpMessageBroker } from "./infrastructure/queue/CloudAmqpMessageBroker.js";
import { VerificationConsumer } from "./infrastructure/queue/consumers/VerificationConsumer.js";
import { BusinessApplicationRepository } from "./infrastructure/repositories/BusinessApplicationRepository.js";
import type { IBusinessVerificationWorker } from "./applications/interface/services/IBusinessVerificationWorker.js";

const repository = container.get<BusinessApplicationRepository>(TYPES.IBusinessApplicationRepository);
const verificationWorker = container.get<IBusinessVerificationWorker>(TYPES.IBusinessVerificationWorker);
const broker = new CloudAmqpMessageBroker();
const verificationConsumer = new VerificationConsumer(broker, verificationWorker);
let stopping = false;

const delay = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

async function dispatchOutbox(): Promise<void> {
  while (!stopping) {
    try {
      const event = await repository.claimOutboxEvent();
      if (!event) {
        await delay(env.kyb.outboxPollIntervalMs);
        continue;
      }
      logger.debug("Outbox event claimed for RabbitMQ publish", {
        eventId: event.id,
        eventType: event.eventType,
        attempts: event.attempts,
      });
      try {
        await broker.publish(event.eventType, event.payload);
        await repository.markOutboxPublished(event.id);
        logger.debug("Outbox event published to RabbitMQ", {
          eventId: event.id,
          eventType: event.eventType,
        });
      } catch (error) {
        logger.error("Outbox event publish failed", {
          eventId: event.id,
          eventType: event.eventType,
          errorType: error instanceof Error ? error.name : "Unknown error",
          errorMessage: error instanceof Error ? error.message : String(error),
        });
        const backoffMs = Math.min(1_000 * 2 ** Math.min(event.attempts, 8), 5 * 60_000);
        const jitterMs = Math.floor(Math.random() * Math.min(backoffMs / 2, 30_000));
        await repository.markOutboxFailed(
          event.id,
          new Date(Date.now() + backoffMs + jitterMs),
          "BROKER_PUBLISH_FAILED",
        );
      }
    } catch (error) {
      logger.error("Outbox dispatch loop failed", {
        errorType: error instanceof Error ? error.name : "Unknown error",
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      await delay(env.kyb.outboxPollIntervalMs);
    }
  }
}

async function startWorker(): Promise<void> {
  logger.debug("Connecting verification worker to database");
  await connectDatabase();
  logger.debug("Connecting verification worker to RabbitMQ");
  await broker.connect();
  await verificationConsumer.start();
  void dispatchOutbox();
  logger.info("KYB verification worker started");
}

async function stopWorker(): Promise<void> {
  if (stopping) return;
  stopping = true;
  await broker.close();
  await db.close();
  process.exit(0);
}

process.once("SIGINT", () => void stopWorker());
process.once("SIGTERM", () => void stopWorker());

void startWorker().catch(async () => {
  logger.error("KYB verification worker could not start; check database and CloudAMQP configuration");
  await broker.close().catch(() => undefined);
  await db.close().catch(() => undefined);
  process.exit(1);
});
