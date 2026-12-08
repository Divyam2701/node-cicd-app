const read = (key, fallback) => {
  const value = process.env[key];
  return value === undefined || value === "" ? fallback : value;
};

const readInt = (key, fallback) => {
  const raw = read(key, undefined);
  if (raw === undefined) return fallback;
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n)) {
    throw new Error(`Environment variable ${key} must be an integer, got "${raw}"`);
  }
  return n;
};

export const env = Object.freeze({
  NODE_ENV: read("NODE_ENV", "development"),
  PORT: readInt("PORT", 3000),
  LOG_LEVEL: read("LOG_LEVEL", "info"),
  SHUTDOWN_GRACE_MS: readInt("SHUTDOWN_GRACE_MS", 8000),
});

export const isProd = env.NODE_ENV === "production";
