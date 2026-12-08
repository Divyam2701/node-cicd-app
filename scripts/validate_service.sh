#!/bin/bash
set -uo pipefail

PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/health"
ATTEMPTS=30

for i in $(seq 1 "${ATTEMPTS}"); do
  if curl -fsS "${URL}" >/dev/null; then
    echo "[validate] healthy after ${i} attempt(s)"
    exit 0
  fi
  echo "[validate] attempt ${i}/${ATTEMPTS} failed, retrying..."
  sleep 3
done

echo "[validate] service never became healthy"
journalctl -u node-cicd-app.service --no-pager -n 100 || true
exit 1
