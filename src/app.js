"use strict";

const express = require("express");
const cors = require("cors");

const config = require("./config");
const routes = require("./routes");
const { requestLogger, notFound, errorHandler } = require("./middleware");

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: config.jsonLimit }));
  app.use(express.urlencoded({ extended: false }));
  app.use(requestLogger);

  app.use("/", routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
