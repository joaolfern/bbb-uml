#!/usr/bin/env bash
# Clone BigBlueButton at the commit the analysis cites into bbb-source/ (shallow).
# Usage (from the repo root):  ./scripts/clone_bbb_source.sh [--full]
set -euo pipefail

BBB_URL=https://github.com/bigbluebutton/bigbluebutton.git
BBB_COMMIT=4c3a477fe3e34a7da6854c491be2c8d02e83c083
DEST=bbb-source

if [ -e "$DEST" ]; then
  echo "$DEST already exists; remove it first to re-clone." >&2
  exit 1
fi

depth=(--depth 1)
[ "${1:-}" = "--full" ] && depth=()

git init -q "$DEST"
git -C "$DEST" remote add origin "$BBB_URL"
git -C "$DEST" fetch "${depth[@]}" origin "$BBB_COMMIT"
git -C "$DEST" checkout -q --detach FETCH_HEAD
echo "$DEST at $(git -C "$DEST" rev-parse HEAD)"
