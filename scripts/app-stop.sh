#!/bin/bash
# app-stop.sh (formerly stop_app.sh)
PM2_BINARY_PATH=~/.npm-global/bin/pm2
SVC_PROCESS_NAME=node-cicd-svc

echo "[app-stop] reloading service with zero downtime..."
if "$PM2_BINARY_PATH" list | grep -q "$SVC_PROCESS_NAME"; then
    "$PM2_BINARY_PATH" restart "$SVC_PROCESS_NAME"
else
    echo "[app-stop] service not running, skipping reload."
fi
