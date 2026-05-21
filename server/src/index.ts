import moduleAlias from "module-alias";
import path from "path";

const isDevelopment = process.env.NODE_ENV !== "production";
const rootDir = isDevelopment ? __dirname : path.join(__dirname, "..");

import http from "http";
import App from "./app";
import { logger } from "./common/utils/logs/logger";
import { cache } from "./common/configs/redis.config";
import { startAllQueueWorkers, stopAllWorkers } from "./common/queue/queue-manager";
import { envs } from "./common/configs/envs.config";
import { SocketService } from "./common/services/socket.service";

const appInstance = new App();
const expressApp = appInstance.getApp();

const port = envs.PORT || 5030;
const server = http.createServer(expressApp);

let shuttingDown = false;

async function bootstrap() {
  try {
    await cache.ping();
    logger.info("Redis connected");

    const socketServiceInstance = new SocketService(server);
    socketServiceInstance.init();
    logger.info("Socket.io server initialized");

    startAllQueueWorkers();
    logger.info("Queue workers started");

    server.listen(port, () => {
      logger.info("Upgence server started", {
        port,
        env: envs.NODE_ENV,
        url: `http://localhost:${port}`,
      });
    });
  } catch (error) {
    logger.error("Fatal startup error", { error });
    process.exit(1);
  }
}

bootstrap();

async function gracefulShutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.warn("Graceful shutdown initiated", { signal });

  server.close(async () => {
    logger.info("HTTP server closed");

    try {
      await stopAllWorkers();
      logger.info("Queue workers stopped");
    } catch (error) {
      logger.error("Error stopping workers", { error });
    }

    process.exit(0);
  });

  setTimeout(() => {
    logger.error("Force exiting after shutdown timeout");
    process.exit(1);
  }, 15_000).unref();
}

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", { error });
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
  gracefulShutdown("unhandledRejection");
});
