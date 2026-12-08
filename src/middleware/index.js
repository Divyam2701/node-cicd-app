"use strict";

const config = require("../config");

function requestLogger(req, res, next) {
  if (!config.logRequests) return next();
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });
  next();
}

function notFound(req, res) {
  res.status(404).json({ error: "Not Found", path: req.originalUrl });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error("Error:", err.stack);
  }
  res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : err.message,
    ...(config.isProduction ? {} : { stack: err.stack }),
  });
}

module.exports = { requestLogger, notFound, errorHandler };
