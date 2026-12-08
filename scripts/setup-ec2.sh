#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# One-Time AWS EC2 Setup Script untuk streetwear.fairuzirhab.my.id
# Aman dijalankan di EC2 yang sudah menjalankan project utama (fairuzirhab.my.id).
# ==============================================================================

REPO_URL="${REPO_URL:-https://github.com/Fairuz-DevCode/OMNIMART.git}"
APP_DIR="${APP_DIR:-/opt/streetwear}"
DOMAIN="streetwear.fairuzirhab.my.id"
NGINX_SITE="/etc/nginx/sites-available/${DOMAIN}"
NGINX_ENABLED="/etc/nginx/sites-enabled/${DOMAIN}"

echo "==> [1/6] Ensuring 2GB swapfile (penting untuk build Docker di EC2 2GB RAM)..."
if [ "$(swapon --show | wc -l)" -eq 0 ] && [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  echo "Swap 2GB berhasil diaktifkan."
else
  echo "Swap sudah aktif."
fi

echo "==> [2/6] Checking Docker & Nginx..."
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker belum terpasang. Install Docker terlebih dahulu:"
  echo "  curl -fsSL https://get.docker.com | sh && sudo usermod -aG docker \$USER"
  exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "Docker Compose plugin belum terpasang (docker compose version gagal)."
  exit 1
fi

if ! command -v nginx >/dev/null 2>&1; then
  echo "Nginx belum terpasang di host. Install dengan: sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx"
  exit 1
fi

echo "==> [2/5] Preparing application directory at ${APP_DIR}..."
if [ ! -d "${APP_DIR}" ]; then
  sudo mkdir -p "${APP_DIR}"
  sudo chown -R "$(whoami):$(whoami)" "${APP_DIR}"
fi

if [ ! -d "${APP_DIR}/.git" ]; then
  git clone "${REPO_URL}" "${APP_DIR}"
else
  cd "${APP_DIR}"
  git fetch origin main
  git checkout main
  git pull origin main
fi

cd "${APP_DIR}"

echo "==> [3/5] Preparing .env.prod..."
if [ ! -f "${APP_DIR}/.env.prod" ]; then
  cp "${APP_DIR}/.env.prod.example" "${APP_DIR}/.env.prod"
  chmod 600 "${APP_DIR}/.env.prod"
  echo "PENTING: File ${APP_DIR}/.env.prod baru dibuat dari template."
  echo "Edit dulu dengan: nano ${APP_DIR}/.env.prod"
else
  echo ".env.prod sudah ada, tidak ditimpa."
fi

echo "==> [4/5] Configuring Host Nginx for ${DOMAIN} (tanpa mengubah fairuzirhab.my.id)..."
sudo cp "${APP_DIR}/infra/nginx/streetwear.fairuzirhab.my.id.conf" "${NGINX_SITE}"
sudo ln -sf "${NGINX_SITE}" "${NGINX_ENABLED}"
sudo nginx -t
sudo systemctl reload nginx

echo "==> [5/5] SSL Certificate (Certbot)..."
if command -v certbot >/dev/null 2>&1; then
  echo "Pastikan DNS A-record '${DOMAIN}' sudah mengarah ke IP publik EC2 ini."
  echo "Lalu jalankan:"
  echo "  sudo certbot --nginx -d ${DOMAIN}"
else
  echo "Certbot belum terpasang. Install dengan:"
  echo "  sudo apt update && sudo apt install -y certbot python3-certbot-nginx"
  echo "  sudo certbot --nginx -d ${DOMAIN}"
fi

echo ""
echo "Setup dasar EC2 selesai! Langkah berikutnya:"
echo "  1. Isi semua rahasia di ${APP_DIR}/.env.prod"
echo "  2. Jalankan pertama kali:"
echo "     cd ${APP_DIR} && docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build"
echo "     docker compose -f docker-compose.prod.yml --env-file .env.prod exec api npx prisma migrate deploy"
echo "  3. Aktifkan HTTPS: sudo certbot --nginx -d ${DOMAIN}"
