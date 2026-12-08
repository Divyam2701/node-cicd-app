"use strict";

function toInt(value, fallback) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function toBool(value, fallback) {
  if (value === undefined) return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
}

const env = process.env.NODE_ENV || "development";

const config = {
  env,
  isProduction: env === "production",
  port: toInt(process.env.PORT, 3000),
  host: process.env.HOST || "0.0.0.0",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  jsonLimit: process.env.JSON_LIMIT || "1mb",
  trustProxy: toBool(process.env.TRUST_PROXY, false),
  shutdownTimeoutMs: toInt(process.env.SHUTDOWN_TIMEOUT_MS, 10000),
  logRequests: toBool(process.env.LOG_REQUESTS, true),
  greeting: {
    defaultName: process.env.GREETING_NAME || "World",
    message:
      process.env.GREETING_MESSAGE ||
      "This is a CI/CD pipeline deployment using AWS!. Added the whole code using the code pipeline & functionality. Also now my task is completed",
  },
};

module.exports = Object.freeze(config);
