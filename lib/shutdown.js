// Graceful shutdown for an http.Server.
//
// On SIGTERM/SIGINT (PM2 restart, CodeDeploy ApplicationStop, Ctrl+C):
//   1. stop accepting new connections,
//   2. let in-flight requests finish,
//   3. exit 0 once the server has closed, or exit 1 if that takes longer
//      than `timeoutMs` (so a stuck keep-alive socket can't block a deploy).

function registerGracefulShutdown(server, options = {}) {
  const timeoutMs = options.timeoutMs ?? 10000;
  const signals = options.signals || ["SIGTERM", "SIGINT"];
  const log = options.log || console.log;
  const exit = options.exit || ((code) => process.exit(code));

  let shuttingDown = false;

  function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    log(`${signal} received, closing server (timeout ${timeoutMs}ms)...`);

    const timer = setTimeout(() => {
      log("Shutdown timed out, forcing exit.");
      exit(1);
    }, timeoutMs);
    timer.unref();

    server.close((err) => {
      clearTimeout(timer);
      if (err) {
        log(`Error while closing server: ${err.message}`);
        return exit(1);
      }
      log("Server closed cleanly.");
      exit(0);
    });

    // Express 5 / Node 18.2+: drop idle keep-alive sockets right away.
    if (typeof server.closeIdleConnections === "function") {
      server.closeIdleConnections();
    }
  }

  for (const signal of signals) {
    process.once(signal, () => shutdown(signal));
  }

  return shutdown;
}

module.exports = registerGracefulShutdown;
