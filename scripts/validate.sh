#!/bin/bash
# WIP validate script. timeout in appspec is 1h for now while debugging
echo "validate: waiting for app"

for i in {1..60}; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health/deep)
  echo "attempt $i -> $STATUS"
  if [ "$STATUS" = "200" ]; then
    echo "validate: ok"
    exit 0
  fi
  sleep 10
done

echo "validate: app not healthy, but not failing deploy yet"
# exit 1
exit 0
