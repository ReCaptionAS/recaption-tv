#!/usr/bin/env bash
# Packages the ReCaption TV app from this repository.
#   ./zabalit.sh   → dist/ReCaption-Samsung.wgt (unsigned)
#                    dist/ReCaption-LG.ipk      (only when ares-package from the webOS CLI is installed)
# Needs: bash, zip; for LG: ares-package (npm install -g @webos-tools/cli).
set -euo pipefail
cd "$(dirname "$0")"
T=tizen/app
L=webos/obchod/app
S=webos/obchod/sluzba

# Shared files must be identical in both apps.
for f in app.js style.css index.html; do
  cmp -s "$T/$f" "$L/$f" || { echo "Error: $T/$f and $L/$f differ" >&2; exit 1; }
done
# The version must be the same everywhere.
v_cfg=$(sed -n 's/.*<widget[^>]* version="\([^"]*\)".*/\1/p' "$T/config.xml")
v_tz=$(sed -n "s/.*var VERZE = '\([^']*\)'.*/\1/p" "$T/platforma.js")
v_app=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$L/appinfo.json")
v_lg=$(sed -n "s/^ *verze: '\([^']*\)'.*/\1/p" "$L/platforma.js")
v_sl=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$S/package.json")
for v in "$v_tz" "$v_app" "$v_lg" "$v_sl"; do
  [ "$v" = "$v_cfg" ] || { echo "Error: version mismatch: config.xml $v_cfg, tizen platforma.js $v_tz, appinfo.json $v_app, webos platforma.js $v_lg, service $v_sl" >&2; exit 1; }
done
echo "Version: $v_cfg"

mkdir -p dist
rm -f dist/ReCaption-Samsung.wgt
# .wgt = zip of tizen/app without hidden files; the signature is added on the user's side (Apps2Samsung / Tizen Studio).
( cd "$T" && find . -type f ! -name '.*' | sed 's|^\./||' | LC_ALL=C sort | zip -q -X -9 ../../dist/ReCaption-Samsung.wgt -@ )
echo "Samsung: dist/ReCaption-Samsung.wgt ($(wc -c < dist/ReCaption-Samsung.wgt) B)"

if command -v ares-package >/dev/null 2>&1; then
  rm -f dist/*.ipk
  ares-package -o dist "$L" "$S" >/dev/null
  mv dist/cz.recaption.tv_*.ipk dist/ReCaption-LG.ipk
  echo "LG: dist/ReCaption-LG.ipk ($(wc -c < dist/ReCaption-LG.ipk) B)"
else
  echo "LG: ares-package not installed – .ipk skipped"
fi
