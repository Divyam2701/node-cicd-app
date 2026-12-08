import { Router } from "express";
import os from "node:os";
import { isShuttingDown } from "../lib/shutdown.js";

const router = Router();

// Health Check Route
router.get("/", (req, res) => {
  if (isShuttingDown()) {
    return res.status(503).json({ status: "draining" });
  }
  res.json({ status: "ok", message: "Server is running fine!" });
});

router.get("/details", (req, res) => {
  res.json({
    status: "ok",
    hostname: os.hostname(),
    loadavg: os.loadavg(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

export default router;
