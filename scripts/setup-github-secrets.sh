#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Helper untuk mengunggah GitHub Actions Secrets via `gh` CLI
# Penggunaan:
#   EC2_HOST="x.x.x.x" EC2_USER="ubuntu" ./scripts/setup-github-secrets.sh
# Opsional:
#   SSH_KEY_PATH="/home/allrole/Documents/aws key/aws-key.pem"
#   EC2_APP_DIR="/opt/streetwear"
#   EC2_PORT="22"
# ==============================================================================

SSH_KEY_PATH="${SSH_KEY_PATH:-/home/allrole/Documents/aws key/aws-key.pem}"
EC2_HOST="${EC2_HOST:-}"
EC2_USER="${EC2_USER:-ubuntu}"
EC2_PORT="${EC2_PORT:-22}"
EC2_APP_DIR="${EC2_APP_DIR:-/opt/streetwear}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Error: GitHub CLI (gh) belum terpasang."
  exit 1
fi

if [ -z "${EC2_HOST}" ]; then
  echo "Error: EC2_HOST wajib diisi. Contoh:"
  echo "  EC2_HOST=\"streetwear.fairuzirhab.my.id\" EC2_USER=\"ubuntu\" ./scripts/setup-github-secrets.sh"
  exit 1
fi

if [ ! -f "${SSH_KEY_PATH}" ]; then
  echo "Error: File SSH key tidak ditemukan di: ${SSH_KEY_PATH}"
  exit 1
fi

echo "==> Mengunggah GitHub Actions Secrets..."
gh secret set EC2_HOST --body "${EC2_HOST}"
gh secret set EC2_USER --body "${EC2_USER}"
gh secret set EC2_PORT --body "${EC2_PORT}"
gh secret set EC2_APP_DIR --body "${EC2_APP_DIR}"
gh secret set EC2_SSH_KEY < "${SSH_KEY_PATH}"

echo "==> Selesai! Daftar secrets yang terdaftar:"
gh secret list
