#!/bin/bash
# CodeDeploy ValidateService hook: fail the deployment if /health does not answer.
set -u

PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/health"
ATTEMPTS=10
DELAY=3

for i in $(seq 1 "$ATTEMPTS"); do
  if curl --silent --fail --max-time 5 "$URL" | grep -q '"status":"ok"'; then
    echo "Health check passed on attempt $i: $URL"
    exit 0
  fi
  echo "Health check attempt $i/$ATTEMPTS failed, retrying in ${DELAY}s..."
  sleep "$DELAY"
done

echo "Service did not become healthy at $URL after $ATTEMPTS attempts."
exit 1
