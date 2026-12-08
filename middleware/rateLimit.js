// Naive fixed-window rate limiter. WIP - not cluster safe, memory grows with
// number of unique IPs and nothing ever cleans it up yet.
// TODO: sweep old entries
// TODO: maybe just use express-rate-limit instead??

module.exports = function rateLimit({ windowMs = 60000, max = 60 } = {}) {
  const hits = {};

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const entry = hits[key];

    if (!entry || now - entry.start > windowMs) {
      hits[key] = { start: now, count: 1 };
      return next();
    }

    entry.count++;
    if (entry.count > max) {
      res.set("Retry-After", Math.ceil((entry.start + windowMs - now) / 1000));
      return res.status(429).json({ error: "Too Many Requests" });
    }

    // res.set("X-RateLimit-Remaining", max - entry.count);
    next();
  };
};
