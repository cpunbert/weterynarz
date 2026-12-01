import "dotenv/config";
import app from "./app";
import { env } from "./config/env";
import { logger } from "./utils/logger";
import { prisma } from "./database";

const PORT = env.port;

if (env.apiKeys.length === 0) {
  logger.warn(
    "API_KEYS is not set: all /api requests will be rejected with 401.",
  );
}

const server = app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info(`API Base URL: http://localhost:${PORT}/api/appointments`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  logger.error("Failed to start server:", error);
  process.exit(1);
});

let shuttingDown = false;

const shutdown = async (signal: NodeJS.Signals) => {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info(`${signal} received, shutting down...`);

  const forceExit = setTimeout(() => {
    logger.error("Shutdown timed out, forcing exit");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async (error) => {
    if (error) {
      logger.error("Error while closing HTTP server:", error);
    }
    await prisma.$disconnect();
    process.exit(error ? 1 : 0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception:", error);
  void shutdown("SIGTERM");
});
