const crypto = require("crypto");

// Attaches a request id to every request and echoes it back as a header.
// TODO: propagate to logs
module.exports = function requestId(options = {}) {
  const header = options.header || "X-Request-Id";
  return (req, res, next) => {
    const incoming = req.get(header);
    req.id = incoming && incoming.length < 128 ? incoming : crypto.randomUUID();
    res.set(header, req.id);
    next();
  };
};
