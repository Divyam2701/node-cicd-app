// Central runtime configuration.
//
// Every setting comes from an environment variable with a safe default, and
// is validated once at startup so a bad value fails fast instead of at the
// first request.

const LOG_LEVELS = ["error", "warn", "info", "debug"];

function parsePort(value, fallback) {
  if (value === undefined || value === "") return fallback;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid PORT "${value}": expected an integer between 0 and 65535`);
  }
  return port;
}

function parseLogLevel(value, fallback) {
  if (value === undefined || value === "") return fallback;
  const level = value.toLowerCase();
  if (!LOG_LEVELS.includes(level)) {
    throw new Error(`Invalid LOG_LEVEL "${value}": expected one of ${LOG_LEVELS.join(", ")}`);
  }
  return level;
}

function loadConfig(env = process.env) {
  return Object.freeze({
    port: parsePort(env.PORT, 3000),
    host: env.HOST || "0.0.0.0",
    logLevel: parseLogLevel(env.LOG_LEVEL, "info"),
    nodeEnv: env.NODE_ENV || "development",
  });
}

// The loaded settings are the default export; loadConfig is exposed
// (non-enumerable) so tests can build a config from a fake env.
const config = loadConfig();
module.exports = Object.defineProperties(
  { ...config },
  {
    loadConfig: { value: loadConfig },
    LOG_LEVELS: { value: LOG_LEVELS },
  }
);
Object.freeze(module.exports);
