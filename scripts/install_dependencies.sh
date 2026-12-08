#!/bin/bash
set -euo pipefail
cd /home/ec2-user/node-cicd-app
npm ci
npm run build
npm prune --omit=dev
