import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { healthRouter } from "./routes/health";
import { rootRouter } from "./routes/root";
import { itemsRouter } from "./routes/items";
import { requestId } from "./middleware/requestId";
import { errorHandler } from "./middleware/errorHandler";
import { AppConfig, loadConfig } from "./config";

export function createApp(config: AppConfig) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "100kb" }));
  app.use(requestId);
  app.use("/", rootRouter);
  app.use("/health", healthRouter);
  app.use("/api/items", itemsRouter);
  app.use((req: Request, res: Response, _next: NextFunction) => res.status(404).json({ error: "Not Found", path: req.path }));
  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  const config = loadConfig();
  createApp(config).listen(config.port, config.host, () => {
    console.log(`server listening on http://${config.host}:${config.port}`);
  });
}
