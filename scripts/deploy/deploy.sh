#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$(dirname "$SCRIPT_DIR")")"

# echo "⚙️  Installing dependencies..."
cd "$PROJECT_ROOT"
# pnpm install --frozen-lockfile

echo "⚙️  Building web apps sequentially..."
pnpm --filter client build:staging
pnpm --filter admin-dashboard build:staging
pnpm --filter concierge-dashboard build:staging

echo "📦  Copying dist outputs to /var/www..."
sudo mkdir -p /var/www/client /var/www/admin-dashboard /var/www/concierge-dashboard /var/www/assets

sudo rm -rf /var/www/client/*
sudo rm -rf /var/www/admin-dashboard/*
sudo rm -rf /var/www/concierge-dashboard/*

sudo cp -r "$PROJECT_ROOT/apps/client/dist/"* /var/www/client/
sudo cp -r "$PROJECT_ROOT/apps/admin-dashboard/dist/"* /var/www/admin-dashboard/
sudo cp -r "$PROJECT_ROOT/apps/concierge-dashboard/dist/"* /var/www/concierge-dashboard/
sudo cp -r "$PROJECT_ROOT/apps/server/src/public/"* /var/www/assets/

sudo chown -R root:root /var/www/assets/images
sudo chmod -R 755 /var/www/assets/images

# common configs
# sudo mkdir -p /etc/nginx/common
# sudo cp "$PROJECT_ROOT/nginx/common/"*.conf /etc/nginx/common/

echo "🧱  Updating NGINX configs..."
sudo cp "$PROJECT_ROOT/apps/client/nginx/staging.nginx.conf" /etc/nginx/sites-available/client.conf
sudo cp "$PROJECT_ROOT/apps/admin-dashboard/nginx/staging.nginx.conf" /etc/nginx/sites-available/admin-dashboard.conf
sudo cp "$PROJECT_ROOT/apps/concierge-dashboard/nginx/staging.nginx.conf" /etc/nginx/sites-available/concierge-dashboard.conf
sudo cp "$PROJECT_ROOT/apps/server/nginx/staging.nginx.conf" /etc/nginx/sites-available/api.conf
sudo cp "$PROJECT_ROOT/apps/server/src/socket/nginx/staging.nginx.conf" /etc/nginx/sites-available/socket.conf

sudo cp "$PROJECT_ROOT/apps/server/src/public/staging.nginx.conf" /etc/nginx/sites-available/assets.conf

sudo ln -sf /etc/nginx/sites-available/client.conf /etc/nginx/sites-enabled/
sudo ln -sf /etc/nginx/sites-available/admin-dashboard.conf /etc/nginx/sites-enabled/
sudo ln -sf /etc/nginx/sites-available/concierge-dashboard.conf /etc/nginx/sites-enabled/
sudo ln -sf /etc/nginx/sites-available/api.conf /etc/nginx/sites-enabled/
sudo ln -sf /etc/nginx/sites-available/socket.conf /etc/nginx/sites-enabled/

sudo ln -sf /etc/nginx/sites-available/assets.conf /etc/nginx/sites-enabled/

sudo nginx -t
sudo systemctl reload nginx

echo "🔒  Re-applying SSL certificates..."
sudo certbot --nginx --non-interactive --agree-tos --redirect

echo "🔄  Restarting server..."
pm2 restart 0

echo "✅ Build and deployment completed successfully!"
