// JSON 404 handler.
//
// Express's default 404 is an HTML page ("Cannot GET /foo"), which is awkward
// for API clients and load-balancer checks. Mount this after every route and
// before the error handler so unmatched requests get a consistent JSON body.

function notFound(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `No route for ${req.method} ${req.originalUrl}`,
    path: req.originalUrl,
  });
}

module.exports = notFound;
