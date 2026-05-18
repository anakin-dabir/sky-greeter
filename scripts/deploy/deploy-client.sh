#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"

cd "$PROJECT_ROOT"

echo "Client: Building..."
pnpm --filter client build:production

sudo rm -rf /var/www/client/*
sudo cp -r "$PROJECT_ROOT/apps/client/dist/"* /var/www/client/

sudo nginx -t
sudo systemctl reload nginx

echo "Client: Build and deployment completed successfully!"
