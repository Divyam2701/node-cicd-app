#!/bin/bash
# app-start.sh (formerly start_app.sh)
SVC_HOME_DIR=/home/ec2-user/node-cicd-svc
PM2_BINARY_PATH=~/.npm-global/bin/pm2
SVC_PROCESS_NAME=node-cicd-svc

cd "$SVC_HOME_DIR"

# Ensure correct permissions
chmod -R 755 "$SVC_HOME_DIR"

# Stop any running PM2 processes
"$PM2_BINARY_PATH" stop all

# Start the service with PM2 under its new name
"$PM2_BINARY_PATH" start server.js --name "$SVC_PROCESS_NAME"
