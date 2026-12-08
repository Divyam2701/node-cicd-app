"use strict";

const startedAt = Date.now();

function health(req, res) {
  res.json({ status: "ok", message: "Server is running fine!" });
}

function liveness(req, res) {
  res.json({
    status: "ok",
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
  });
}

function readiness(req, res) {
  const memory = process.memoryUsage();
  const heapUsedMb = Math.round(memory.heapUsed / 1024 / 1024);

  // Crude readiness heuristic, tune later
  const ready = heapUsedMb < 512;

  res.status(ready ? 200 : 503).json({
    status: ready ? "ready" : "not_ready",
    heapUsedMb,
    pid: process.pid,
    node: process.version,
  });
}

module.exports = { health, liveness, readiness };
