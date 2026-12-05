import "reflect-metadata";
import http from "http";
import app from "./app.js";
import { env } from "./infrastructure/config/env.js";
import { connectDatabase } from "./infrastructure/config/db.js";
import { logger } from "./shared/utils/logger.js";

const port = env.port;

async function startServer() {
  try {
    await connectDatabase();

    const server = http.createServer(app);
    server.listen(port, () => {
      logger.info("Server listening v1", { port });
    });
  } catch (error) {
    logger.error("Failed to start server", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    process.exit(1);
  }
}

void startServer();
