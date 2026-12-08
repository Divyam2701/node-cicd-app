#!/bin/bash
cd /home/ec2-user/node-cicd-app

# Ensure correct permissions
chmod -R 755 /home/ec2-user/node-cicd-app

# ESM + top-level await needs node >= 20
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Node $NODE_MAJOR is too old for ESM build, need >= 20"
  exit 1
fi

# Stop any running PM2 processes
~/.npm-global/bin/pm2 stop all

# Start the application with PM2 (ESM entry)
~/.npm-global/bin/pm2 start app.js --name node-app --interpreter node
