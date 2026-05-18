#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DEPLOY_DIR="/var/www"

APPS=("admin-dashboard" "client" "concierge-dashboard")

usage() {
  echo "Usage: $0 [app-name...]"
  echo "  No args  → build & deploy all apps"
  echo "  $0 admin-dashboard  → build & deploy only admin-dashboard"
  echo "  $0 admin-dashboard client  → build & deploy both"
  exit 1
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then usage; fi

TARGETS=("${@:-${APPS[@]}}")
if [[ $# -eq 0 ]]; then TARGETS=("${APPS[@]}"); fi

echo "==> Installing workspace dependencies..."
pnpm install --frozen-lockfile

for app in "${TARGETS[@]}"; do
  APP_DIR="$ROOT_DIR/apps/$app"
  if [[ ! -d "$APP_DIR" ]]; then
    echo "ERROR: $APP_DIR not found, skipping"
    continue
  fi

  echo "==> Building $app..."
  pnpm --filter "$app" build

  echo "==> Deploying $app → $DEPLOY_DIR/$app/"
  rm -rf "$DEPLOY_DIR/$app"/*
  cp -r "$APP_DIR/dist/"* "$DEPLOY_DIR/$app/"

  echo "==> $app deployed"
  echo ""
done

echo "Done. All targets deployed."
