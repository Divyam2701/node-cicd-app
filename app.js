const express = require("express");
const cors = require("cors"); // Enable CORS support
const rateLimit = require("./middleware/rateLimit");
const requestId = require("./middleware/requestId");
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Support JSON payloads
app.use(requestId());
// app.use(rateLimit({ windowMs: 60000, max: 100 })); // TODO turn back on after load test

// Root Route
app.get("/", (req, res) => {
  res.send("Hello, World! This is a CI/CD pipeline deployment using AWS!. Added the whole code using the code pipeline & functionality. Also now my task is completed");
});

// Health Check Route
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running fine!" });
});

// WIP: deeper health check, validate.sh hits this
app.get("/health/deep", async (req, res) => {
  // TODO check downstream deps here once we have some
  const checks = {
    memory: process.memoryUsage().rss < 1024 * 1024 * 1024,
    uptime: process.uptime() > 5,
  };
  const ok = Object.values(checks).every(Boolean);
  res.status(ok ? 200 : 503).json({ ok, checks, requestId: req.id });
});

// WIP debug route, remove before merge!!
app.get("/debug/env", (req, res) => {
  res.json({ node: process.version, pid: process.pid, cwd: process.cwd(), argv: process.argv });
});

// Global Error Handler
// commented out for now, express default handler gives better stack traces while debugging
// app.use((err, req, res, next) => {
//   console.error("Error:", err.stack);
//   res.status(500).json({ error: "Internal Server Error" });
// });

// Start Server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
});
