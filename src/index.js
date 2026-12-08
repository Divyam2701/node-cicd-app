"use strict";

const { createApp } = require("./app");
const config = require("./config");

const app = createApp();

const server = app.listen(config.port, config.host, () => {
  console.log(`Server is running on http://${config.host}:${config.port} (${config.env})`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, closing server...`);
  server.close((err) => {
    if (err) {
      console.error("Error while closing server", err);
      process.exit(1);
    }
    process.exit(0);
  });

  // Force exit if connections hang around
  setTimeout(() => {
    console.warn("Forcing shutdown after timeout");
    process.exit(1);
  }, config.shutdownTimeoutMs).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

module.exports = server;
