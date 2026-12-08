#!/bin/bash
# Install production dependencies from the lockfile.
cd /home/ec2-user/node-cicd-app
npm ci --omit=dev
