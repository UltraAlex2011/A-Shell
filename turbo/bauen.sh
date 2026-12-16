#!/bin/sh
# Packt die Zen-Erweiterung nach turbo/turbo@a-shell.xpi
# (unsigniert - Zen laedt sie nur, wenn das freigegeben ist, siehe Doku).
A="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
cd "$A/turbo/erweiterung" || exit 1
rm -f "$A/turbo/turbo@a-shell.xpi"
exec "$A/quickshell/scripts/werkzeug" bsdtar --format zip -cf "$A/turbo/turbo@a-shell.xpi" \
    manifest.json hintergrund.js popup.html popup.css popup.js symbol.svg
