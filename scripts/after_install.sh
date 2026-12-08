#!/bin/bash
# WIP - not wired into appspec yet (hook is commented out)
cd /home/ec2-user/node-cicd-app || exit 1

echo "after_install: checking node_modules"
if [ ! -d node_modules ]; then
  echo "node_modules missing from artifact!"
  # npm ci --omit=dev
fi

# TODO: write a .env from SSM parameters
# aws ssm get-parameters-by-path --path /node-cicd-app/ --with-decryption ...

# TODO: run migrations here once there is a database

# quick sanity check that the app at least parses
node --check app.js || echo "app.js failed syntax check (ignoring for now)"

echo "after_install: done"
