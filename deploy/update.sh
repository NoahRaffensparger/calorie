#!/usr/bin/env bash
# Pull the latest code from GitHub, rebuild, and restart.  Run:  sudo bash /srv/calorie/deploy/update.sh
set -euo pipefail
APP_DIR="/srv/calorie"
APP_USER="calorie"

sudo -u "$APP_USER" bash -c "cd $APP_DIR && git pull --ff-only && npm ci && npm run build"
systemctl restart calorie
echo "✔ Updated and restarted. Logs: journalctl -u calorie -f"
