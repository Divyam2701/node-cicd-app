#!/bin/bash
cd /home/ec2-user/node-cicd-app

# Ensure correct permissions
chmod -R 755 /home/ec2-user/node-cicd-app

# Stop any running PM2 processes
# ~/.npm-global/bin/pm2 stop all
~/.npm-global/bin/pm2 delete all || true

# Start the application with PM2
# TODO: name it so stop_app.sh can find it? currently stop_app greps for node-app
~/.npm-global/bin/pm2 start app.js --name node-app --max-memory-restart 300M
~/.npm-global/bin/pm2 save
