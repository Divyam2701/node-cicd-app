export interface AppConfig {
  port: number;
  host: string;
  corsOrigin: string | string[];
  env: "development" | "production" | "test";
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) throw new Error(`invalid PORT: ${env.PORT}`);
  const nodeEnv = (env.NODE_ENV ?? "development") as AppConfig["env"];
  return {
    port,
    host: env.HOST ?? "0.0.0.0",
    corsOrigin: env.CORS_ORIGIN ? env.CORS_ORIGIN.split(",") : "*",
    env: nodeEnv,
  };
}
