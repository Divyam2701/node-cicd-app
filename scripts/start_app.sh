#!/bin/bash
set -euo pipefail

echo "[start] starting node-cicd-app via systemd"
systemctl restart node-cicd-app.service

# give it a moment and print status for the CodeDeploy log
sleep 2
systemctl --no-pager --lines=20 status node-cicd-app.service || true
