#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 server (1 GB RAM or more).
# Run as root:  curl -fsSL https://raw.githubusercontent.com/NoahRaffensparger/calorie/master/deploy/setup.sh | bash
#   or copy this file to the server and run:  bash setup.sh
#
# Installs Node 24, Caddy (automatic HTTPS), the app as a systemd service, and a firewall.
# Asks for your keys once and stores them in /srv/calorie/.env.local (readable only by the app).
set -euo pipefail

REPO="https://github.com/NoahRaffensparger/calorie.git"
BRANCH="master"
APP_DIR="/srv/calorie"
APP_USER="calorie"

[ "$(id -u)" -eq 0 ] || { echo "Run this as root (sudo bash setup.sh)."; exit 1; }
# Everything runs inside main(), so bash reads the whole file before starting.
# (When piped from curl, bash would otherwise keep reading the script from stdin.)
main() {
exec < /dev/tty # prompts read from the keyboard, even when piped from curl

# ---------------------------------------------------------------- address
IP=$(curl -4 -fsS https://api.ipify.org)
DEFAULT_DOMAIN="${IP//./-}.sslip.io"
read -rp "Domain for the app [${DEFAULT_DOMAIN}]: " DOMAIN
DOMAIN=${DOMAIN:-$DEFAULT_DOMAIN}

# ---------------------------------------------------------------- keys
echo "Paste your keys (input for secrets is hidden):"
read -rp  "  NEXT_PUBLIC_SUPABASE_URL: " SUPABASE_URL
read -rp  "  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: " SUPABASE_KEY
read -rp  "  FATSECRET_CLIENT_ID: " FS_ID
read -rsp "  FATSECRET_CLIENT_SECRET: " FS_SECRET; echo
read -rp  "  FATSECRET_SCOPE [basic]: " FS_SCOPE
FS_SCOPE=${FS_SCOPE:-basic}

# ---------------------------------------------------------------- system
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y curl git ufw debian-keyring debian-archive-keyring apt-transport-https unattended-upgrades

# swap so `next build` doesn't run out of memory on small servers
if ! swapon --show | grep -q /swapfile; then
    fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
    echo "/swapfile none swap sw 0 0" >> /etc/fstab
fi

# Node 24
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt-get install -y nodejs

# Caddy (reverse proxy that gets and renews HTTPS certificates by itself)
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
apt-get update -y && apt-get install -y caddy

# firewall: SSH and web only
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# automatic security updates
dpkg-reconfigure -f noninteractive unattended-upgrades

# ---------------------------------------------------------------- app
id "$APP_USER" &>/dev/null || useradd --system --create-home --shell /usr/sbin/nologin "$APP_USER"
if [ ! -d "$APP_DIR/.git" ]; then
    git clone --branch "$BRANCH" "$REPO" "$APP_DIR"
fi

umask 077
cat > "$APP_DIR/.env.local" <<ENV
NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${SUPABASE_KEY}
FATSECRET_CLIENT_ID=${FS_ID}
FATSECRET_CLIENT_SECRET=${FS_SECRET}
FATSECRET_SCOPE=${FS_SCOPE}
ENV
umask 022
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

sudo -u "$APP_USER" bash -c "cd $APP_DIR && npm ci && npm run build"

cat > /etc/systemd/system/calorie.service <<UNIT
[Unit]
Description=Calorie Tracker (Next.js)
After=network-online.target
Wants=network-online.target

[Service]
User=${APP_USER}
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
# FatSecret allowlists this server's IPv4 address, so don't let Node pick IPv6
Environment=NODE_OPTIONS=--dns-result-order=ipv4first
ExecStart=${APP_DIR}/node_modules/.bin/next start --hostname 127.0.0.1 --port 3000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/caddy/Caddyfile <<CADDY
${DOMAIN} {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
CADDY

systemctl daemon-reload
systemctl enable --now calorie
systemctl reload caddy

cat <<DONE

✔ Done. Your app: https://${DOMAIN}
  (the HTTPS certificate can take a minute on first visit)

Next steps:
  1. Add this IP to your FatSecret allowlist:  ${IP}
  2. In Supabase → Authentication → URL Configuration:
       Site URL:       https://${DOMAIN}
       Redirect URL:   https://${DOMAIN}/auth/confirm
  3. To deploy new code later:  sudo bash ${APP_DIR}/deploy/update.sh

Logs:  journalctl -u calorie -f
DONE
}

main "$@"
