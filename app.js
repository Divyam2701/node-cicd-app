const express = require("express");
const cors = require("cors"); // Enable CORS support
const config = require("./config");
const app = express();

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
app.listen(config.port, config.host, () => {
  console.log(
    `🚀 Server is running on http://${config.host}:${config.port} (env=${config.nodeEnv}, logLevel=${config.logLevel})`
  );
});
