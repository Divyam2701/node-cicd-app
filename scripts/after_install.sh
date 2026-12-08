#!/bin/bash
set -euo pipefail

APP_DIR=/opt/node-cicd-app

chown -R nodeapp:nodeapp "${APP_DIR}"
chmod 644 /etc/systemd/system/node-cicd-app.service
chmod 640 /etc/node-cicd-app/node-cicd-app.env
chown root:nodeapp /etc/node-cicd-app/node-cicd-app.env

systemctl daemon-reload
systemctl enable node-cicd-app.service
