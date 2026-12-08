const express = require("express");
const path = require("path");

// Read name/version once at startup so the route never touches the disk.
const pkg = require(path.join(__dirname, "..", "package.json"));

const router = express.Router();

const startedAt = new Date().toISOString();

// GET /version
// Returns build metadata so a deploy can be verified from the outside.
router.get("/", (req, res) => {
  res.json({
    name: pkg.name,
    version: pkg.version,
    node: process.version,
    commit: process.env.GIT_COMMIT || null,
    startedAt,
  });
});

module.exports = router;
