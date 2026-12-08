import express from "express";
import cors from "cors";

import { env } from "./lib/env.js";
import { logger, httpLogger } from "./lib/logger.js";
import { registerShutdown } from "./lib/shutdown.js";
import { asyncHandler, HttpError } from "./lib/http.js";
import rootRouter from "./routes/root.js";
import healthRouter from "./routes/health.js";

const app = express();
const PORT = env.PORT;

// Middleware
app.use(cors());
app.use(express.json());
app.use(httpLogger());

// Routes
app.use("/", rootRouter);
app.use("/health", healthRouter);

app.get(
  "/version",
  asyncHandler(async (req, res) => {
    const pkg = await import("./package.json", { with: { type: "json" } });
    res.json({ name: pkg.default.name, version: pkg.default.version });
  }),
);

app.use((req, res, next) => {
  next(new HttpError(404, `Route ${req.method} ${req.path} not found`));
});

// Global Error Handler
app.use((err, req, res, next) => {
  const status = err instanceof HttpError ? err.status : 500;
  if (status >= 500) logger.error("Error:", err.stack);
  res.status(status).json({ error: status >= 500 ? "Internal Server Error" : err.message });
});

// Start Server (top-level await)
const server = await new Promise((resolve) => {
  const s = app.listen(PORT, "0.0.0.0", () => resolve(s));
});
logger.info(`🚀 Server is running on http://0.0.0.0:${PORT}`);

registerShutdown(server);

export default app;
