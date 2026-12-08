#!/bin/bash
echo "Reloading application with zero downtime..."
if ~/.npm-global/bin/pm2 list | grep -q "app"; then
  ~/.npm-global/bin/pm2 restart app
else
  echo "Application not running, skipping reload."
fi
