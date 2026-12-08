#!/bin/bash
# WIP - runs as root, prepares the box before files are copied
set -e

echo "before_install: cleaning old deployment"
# TODO: is this safe? the old dir might still be serving traffic
# rm -rf /home/ec2-user/node-cicd-app/*

echo "before_install: making sure pm2 is around"
if [ ! -x /home/ec2-user/.npm-global/bin/pm2 ]; then
  echo "pm2 missing!! install it manually for now"
  # sudo -u ec2-user npm install -g pm2
fi

# TODO log rotation
# TODO set ulimits

echo "before_install: done"
