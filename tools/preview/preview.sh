#!/bin/sh
# Offline 8-view preview of one model, without a browser.
# usage (from the repo root, Git Bash): sh tools/preview/preview.sh ./src/models/<cat>/<Model>.jsx <outName> ['{"param":value}']
# Writes tools/preview/out/<outName>.json (world-space triangles) and .png (8-view sheet), and
# prints: tris, NaN count, bounding size and minY (must be >= 0).
# Needs node, python 3 with numpy + pillow.
set -e
OUT=tools/preview/out
mkdir -p "$OUT"
MSYS_NO_PATHCONV=1 node tools/preview/export.mjs "$1" "$OUT/$2.json" "${3:-{\}}"
python tools/preview/render8.py "$OUT/$2.json" "$OUT/$2.png"
echo "sheet: $OUT/$2.png"
