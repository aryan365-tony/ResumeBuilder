#!/bin/bash
# Usage: bash create-zip.sh
# Creates /home/aryan/reactive-resume-web.zip with all source code,
# excluding build artifacts and sensitive files.

set -e

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
OUTPUT="$HOME/reactive-resume-web.zip"

echo "Creating zip from $REPO_ROOT/apps/web..."
rm -f "$OUTPUT"

zip -r "$OUTPUT" apps/web \
  --exclude "apps/web/node_modules/*" \
  --exclude "apps/web/.next/*" \
  --exclude "apps/web/.turbo/*" \
  --exclude "apps/web/reports/*" \
  --exclude "apps/web/.env" \
  --exclude "apps/web/.env.local" \
  --exclude "apps/web/curl-migrate.sh"

SIZE=$(du -sh "$OUTPUT" | cut -f1)
echo "Done: $OUTPUT ($SIZE)"
