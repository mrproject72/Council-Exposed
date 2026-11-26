#!/usr/bin/env bash
# Deploy the built site to statichost.eu (backup host).
#
# Reads STATICHOST_APIKEY and STATICHOST_SITE from the environment or a local .env.
# The API key is never printed and never committed.
#
# Usage:
#   ./scripts/deploy-statichost.sh
#
# Prereqs: zip and curl installed; a token created at https://builder.statichost.eu/account
set -euo pipefail

cd "$(dirname "$0")/.."

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

: "${STATICHOST_APIKEY:?STATICHOST_APIKEY is not set. Create a token at https://builder.statichost.eu/account and put it in .env (gitignored).}"
: "${STATICHOST_SITE:?STATICHOST_SITE is not set. Set it to your statichost.eu site name.}"

BUILDER_HOST="${STATICHOST_BUILDER:-https://builder.statichost.eu}"
NPM_CLI="${NPM_CLI:-npm}"

echo "Building..."
"$NPM_CLI" run build

TMP_DIR="$(mktemp -d)"
ZIP="$TMP_DIR/councilwatch.zip"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "Zipping dist/ contents..."
( cd dist && zip -qr "$ZIP" . )

echo "Uploading to $BUILDER_HOST/$STATICHOST_SITE/drop ..."
curl --fail-with-body \
  -X POST "$BUILDER_HOST/$STATICHOST_SITE/drop" \
  -H "Authorization: Bearer $STATICHOST_APIKEY" \
  -H "Content-Type: application/zip" \
  -H "Accept: text/plain" \
  --data-binary "@$ZIP"

echo
echo "Deployed to statichost.eu (site: $STATICHOST_SITE)."