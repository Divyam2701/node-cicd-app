import { Router } from "express";

export const healthRouter = Router();
const started = Date.now();

healthRouter.get("/", (_req, res) => {
  res.json({ status: "ok", uptimeSeconds: Math.round((Date.now() - started) / 1000) });
});
