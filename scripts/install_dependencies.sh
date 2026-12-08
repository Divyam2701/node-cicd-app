#!/bin/bash
set -euo pipefail

APP_USER=nodeapp
APP_DIR=/opt/node-cicd-app

echo "[install] ensuring service user ${APP_USER} exists"
if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  useradd --system --no-create-home --shell /sbin/nologin "${APP_USER}"
fi

echo "[install] ensuring node is installed"
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
  yum install -y nodejs
fi

echo "[install] removing old PM2 setup if present"
if [ -x /home/ec2-user/.npm-global/bin/pm2 ]; then
  sudo -u ec2-user /home/ec2-user/.npm-global/bin/pm2 delete all || true
  sudo -u ec2-user /home/ec2-user/.npm-global/bin/pm2 kill || true
fi

echo "[install] preparing ${APP_DIR}"
mkdir -p "${APP_DIR}" /etc/node-cicd-app
chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}"

echo "Skipping npm install since node_modules is included in the artifact."
