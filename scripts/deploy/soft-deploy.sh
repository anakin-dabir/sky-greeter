#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"

echo "⚙️  Building web apps sequentially..."
cd "$PROJECT_ROOT"

pnpm --filter client build:staging
pnpm --filter admin-dashboard build:staging
pnpm --filter concierge-dashboard build:staging

echo "📦  Copying dist outputs to /var/www..."

sudo mkdir -p /var/www/client /var/www/admin-dashboard /var/www/concierge-dashboard

sudo rm -rf /var/www/client/*
sudo rm -rf /var/www/admin-dashboard/*
sudo rm -rf /var/www/concierge-dashboard/*

if [ -d "$PROJECT_ROOT/apps/client/dist" ]; then
  sudo cp -r "$PROJECT_ROOT/apps/client/dist/"* /var/www/client/
fi

if [ -d "$PROJECT_ROOT/apps/admin-dashboard/dist" ]; then
  sudo cp -r "$PROJECT_ROOT/apps/admin-dashboard/dist/"* /var/www/admin-dashboard/
fi

if [ -d "$PROJECT_ROOT/apps/concierge-dashboard/dist" ]; then
  sudo cp -r "$PROJECT_ROOT/apps/concierge-dashboard/dist/"* /var/www/concierge-dashboard/
fi

echo "🔄 Reloading services..."
sudo systemctl reload nginx
pm2 restart all --update-env

echo "✅ Build and copy completed successfully!"