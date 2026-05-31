#!/usr/bin/env bash
set -euo pipefail

# Strips premium code from the repo for public/OSS distribution.
# Usage: ./scripts/strip-premium.sh [target-dir]
#   target-dir defaults to a temp directory; the path is printed at the end.

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-$(mktemp -d)}"

echo "Copying repo to $TARGET ..."
rsync -a --exclude node_modules --exclude .git --exclude dist "$REPO_ROOT/" "$TARGET/"

echo "Removing premium directory ..."
rm -rf "$TARGET/src/premium"

echo "Removing premium imports from source files ..."
# Remove any line that imports from 'premium' or '../premium' or './premium'
find "$TARGET/src" -type f \( -name '*.ts' -o -name '*.tsx' \) -exec \
  sed -i.bak "/from ['\"].*premium/d" {} \;

# Remove <PremiumGate> blocks (single-line usage)
find "$TARGET/src" -type f \( -name '*.ts' -o -name '*.tsx' \) -exec \
  sed -i.bak "/<PremiumGate/d; /<\/PremiumGate>/d" {} \;

# Clean up sed backup files
find "$TARGET" -name '*.bak' -delete

echo "Setting VITE_PREMIUM=false ..."
if [ -f "$TARGET/.env" ]; then
  sed -i.bak 's/VITE_PREMIUM=true/VITE_PREMIUM=false/' "$TARGET/.env"
  rm -f "$TARGET/.env.bak"
fi

echo "Done. Public build ready at: $TARGET"
