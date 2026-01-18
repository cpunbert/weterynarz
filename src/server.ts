import "dotenv/config";
import app from "./app";
import { logger } from "./utils/logger";
import { prisma } from "./database";

const PORT = process.env.PORT || 3000;

const run = async () => {
  app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
    logger.info(`API Base URL: http://localhost:${PORT}/api/appointments`);
  });
};

async function main() {
  await run();
}

main().catch(async (e) => {
  logger.error("Failed to start server:", e);
  await prisma.$disconnect();
  process.exit(1);
});

const shutdown = async () => {
  logger.info("Shutting down...");
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
