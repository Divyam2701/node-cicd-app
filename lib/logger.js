import { env } from "./env.js";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = LEVELS[env.LOG_LEVEL] ?? LEVELS.info;

const stamp = () => new Date().toISOString();

const make = (level, sink) => (...args) => {
  if (LEVELS[level] < threshold) return;
  sink(`[${stamp()}] ${level.toUpperCase()}`, ...args);
};

export const logger = {
  debug: make("debug", console.debug),
  info: make("info", console.log),
  warn: make("warn", console.warn),
  error: make("error", console.error),
};

export function httpLogger() {
  return (req, res, next) => {
    const started = performance.now();
    res.on("finish", () => {
      const ms = (performance.now() - started).toFixed(1);
      logger.info(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms} ms)`);
    });
    next();
  };
}

export default logger;
