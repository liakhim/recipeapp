#!/usr/bin/env bash
set -euo pipefail

: "${BEGET_HOST:?Set BEGET_HOST, for example user.beget.tech}"
: "${BEGET_USER:?Set BEGET_USER, for example user}"
: "${BEGET_PATH:?Set BEGET_PATH, for example /home/u/user/recipeapp}"

REMOTE="${BEGET_USER}@${BEGET_HOST}"

if [ -f package.json ]; then
  npm install
  npm run build
fi

rsync -az --delete \
  --exclude='.env' \
  --exclude='.git/' \
  --exclude='node_modules/' \
  --exclude='vendor/' \
  --exclude='storage/logs/*' \
  --exclude='storage/framework/cache/*' \
  --exclude='storage/framework/sessions/*' \
  --exclude='storage/framework/views/*' \
  ./ "${REMOTE}:${BEGET_PATH}/"

ssh "${REMOTE}" "cd '${BEGET_PATH}' && composer install --no-dev --prefer-dist --optimize-autoloader && php artisan migrate --force && php artisan storage:link || true && php artisan optimize"
