import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { createLogger, format, transports } from "winston";

const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: format.combine(format.timestamp(), format.json()),
  transports: [new transports.Console()],
});

const tsx = resolve("node_modules/tsx/dist/cli.mjs");
const children = [
  ["API", [tsx, "watch", "src/server.ts"]],
  ["Verification worker", [tsx, "watch", "src/worker.ts"]],
].map(([name, args]) => {
  logger.info(`Starting ${name.toLowerCase()}`);
  const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env });
  child.on("error", (error) => {
    logger.error(`${name} failed to start`, { error: error.message });
    stop(1);
  });
  return child;
});

let stopping = false;
function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill("SIGTERM");
  }
  process.exitCode = exitCode;
}

for (const child of children) {
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}

process.once("SIGINT", () => stop(0));
process.once("SIGTERM", () => stop(0));
