#!/bin/bash
echo "Reloading application with zero downtime..."
# trying reload instead of restart, not sure it matters
if ~/.npm-global/bin/pm2 list | grep -q "node-app"; then
  ~/.npm-global/bin/pm2 reload node-app --update-env
  # ~/.npm-global/bin/pm2 restart node-app
else
  echo "Application not running, skipping reload."
fi
