import { env } from "./env.js";
import { logger } from "./logger.js";

let shuttingDown = false;

export function registerShutdown(server) {
  const handler = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.warn(`${signal} received, draining connections`);

    server.close((err) => {
      if (err) {
        logger.error("close failed", err);
        process.exit(1);
      }
      logger.info("server closed cleanly");
      process.exit(0);
    });

    setTimeout(() => {
      logger.error(`forced exit after ${env.SHUTDOWN_GRACE_MS} ms`);
      process.exit(1);
    }, env.SHUTDOWN_GRACE_MS).unref();
  };

  for (const sig of ["SIGTERM", "SIGINT"]) {
    process.once(sig, () => handler(sig));
  }
}

export const isShuttingDown = () => shuttingDown;
