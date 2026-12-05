export const RABBITMQ_EXCHANGE = "kyb.verification";

export const RABBITMQ_QUEUES = {
  VERIFICATION: "kyb.verification.jobs",
  DEAD_LETTER: "kyb.verification.dlq",
} as const;

export const RABBITMQ_ROUTING_KEYS = {
  VERIFICATION: "verification",
  DEAD_LETTER: "dead-letter",
} as const;

export const QUEUE_ERROR_CODES = {
  CLOUDAMQP_NOT_CONNECTED: "CLOUDAMQP_NOT_CONNECTED",
  CLOUDAMQP_URL_NOT_CONFIGURED: "CLOUDAMQP_URL_NOT_CONFIGURED",
} as const;
