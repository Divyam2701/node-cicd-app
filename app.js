const express = require("express");
const cors = require("cors"); // Enable CORS support
const registerGracefulShutdown = require("./lib/shutdown");
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Support JSON payloads

// Root Route
app.get("/", (req, res) => {
  res.send("Hello, World! This is a CI/CD pipeline deployment using AWS!. Added the whole code using the code pipeline & functionality. Also now my task is completed");
});

// Health Check Route
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running fine!" });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

// Start Server
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
});

// Finish in-flight requests before exiting on SIGTERM/SIGINT
registerGracefulShutdown(server, {
  timeoutMs: Number(process.env.SHUTDOWN_TIMEOUT_MS) || 10000,
});
