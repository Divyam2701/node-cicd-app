const express = require("express");
const cors = require("cors"); // Enable CORS support
const db = require("./db");
const crudRouter = require("./routes/crud");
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

// In-memory database CRUD API
app.use("/api", crudRouter);

app.post("/admin/snapshot", (req, res) => {
  db.saveSnapshot();
  res.json({ saved: true });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Internal Server Error" : err.message });
});

// Boot the database
db.loadSnapshot();
db.seed();
db.startAutoSave(parseInt(process.env.DB_AUTOSAVE_MS || "30000", 10));

// Start Server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
});
