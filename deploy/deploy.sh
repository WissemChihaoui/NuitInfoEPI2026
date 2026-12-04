#!/usr/bin/env bash
# Builds MUSÉE 2046 here, ships it to the VPS and (re)starts the "epi-musee" container.
# Usage: deploy/deploy.sh [ssh-host]   (default: rezervy-vps from ~/.ssh/config)
# The server keeps its own ~/apps/epi-musee/.env (e.g. ANTHROPIC_API_KEY); it is never uploaded.
set -euo pipefail
HOST="${1:-rezervy-vps}"
APP=epi-musee
DIR="apps/$APP"
cd "$(dirname "$0")/.."

npm test
npm run build
tar czf "/tmp/$APP.tgz" Dockerfile .dockerignore package.json package-lock.json server src/data dist
scp -q "/tmp/$APP.tgz" "$HOST:/tmp/$APP.tgz"

ssh "$HOST" "set -e
  mkdir -p ~/$DIR && cd ~/$DIR
  rm -rf dist server src vendor && tar xzf /tmp/$APP.tgz && rm /tmp/$APP.tgz
  touch .env
  docker build -q -t $APP:latest .
  docker rm -f $APP >/dev/null 2>&1 || true
  docker run -d --name $APP --restart unless-stopped -p 127.0.0.1:3046:3046 --env-file .env --memory 256m $APP:latest >/dev/null
  for i in \$(seq 1 20); do curl -fsS http://127.0.0.1:3046/healthz >/dev/null 2>&1 && break; sleep 1; done
  curl -fsS http://127.0.0.1:3046/healthz && echo ' — $APP is up'
  docker image prune -f >/dev/null"
