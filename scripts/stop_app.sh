#!/bin/bash
set -uo pipefail

echo "[stop] stopping node-cicd-app"
if systemctl list-unit-files | grep -q '^node-cicd-app.service'; then
  systemctl stop node-cicd-app.service || true
else
  echo "systemd unit not installed yet, skipping stop."
fi
