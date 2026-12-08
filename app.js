const express = require("express");
const cors = require("cors"); // Enable CORS support
const notFound = require("./middleware/notFound");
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

// 404 Handler (must come after all routes)
app.use(notFound);

// Global Error Handler
app.use((err, req, res, next) => {
  // Malformed JSON bodies and other client errors carry their own status.
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error("Error:", err.stack);
  }
  res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : err.message,
  });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
});
