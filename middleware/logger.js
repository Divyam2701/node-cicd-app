// Request-logging middleware.
//
// Logs one line per request once the response has finished:
//   2026-12-07T21:30:00.000Z GET /health 200 1.42ms
//
// Uses process.hrtime.bigint() for sub-millisecond timing and listens on
// both "finish" (normal completion) and "close" (client disconnected early)
// so aborted requests are still logged exactly once.

function formatDuration(startNs) {
  const elapsedNs = process.hrtime.bigint() - startNs;
  return `${(Number(elapsedNs) / 1e6).toFixed(2)}ms`;
}

function requestLogger(options = {}) {
  const log = options.log || console.log;
  const skip = options.skip || (() => false);

  return function logRequest(req, res, next) {
    if (skip(req)) return next();

    const start = process.hrtime.bigint();
    let logged = false;

    const done = () => {
      if (logged) return;
      logged = true;
      const status = res.headersSent ? res.statusCode : "-";
      log(
        `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${status} ${formatDuration(start)}`
      );
    };

    res.on("finish", done);
    res.on("close", done);
    next();
  };
}

module.exports = requestLogger;
