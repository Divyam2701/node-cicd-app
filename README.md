
## Rate limiting

Each client IP may make `RATE_LIMIT_MAX` requests (default 100) per `RATE_LIMIT_WINDOW_MS` (default 60000). Over the limit the app answers 429. The counter lives in memory, so each instance counts separately.
