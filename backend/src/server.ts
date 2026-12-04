import "reflect-metadata";
import http from "http";
import app from "./app.js";
import { env } from "./infrastructure/config/env.js";
import { connectDatabase } from "./infrastructure/config/db.js";

const port = env.port;

async function startServer() {
  try {
    await connectDatabase();

    const server = http.createServer(app);
    server.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

void startServer();
