#!/bin/sh
# Rebuild the PNGs in src/img from the SVG sources in art/. Needs rsvg-convert.
set -eu
cd "$(dirname "$0")"
out=../src/img
mkdir -p "$out/emoji"
rsvg-convert -w 512 logo.svg -o "$out/logo.png"
rsvg-convert -w 1200 -h 630 card-en.svg -o "$out/social-card.png"
rsvg-convert -w 1200 -h 630 card-ja.svg -o "$out/social-card-ja.png"
rsvg-convert -w 32 logo.svg -o "$out/favicon-32x32.png"
rsvg-convert -w 16 logo.svg -o "$out/favicon-16x16.png"
rsvg-convert -w 180 -h 180 -b '#fafaf8' logo.svg -o "$out/apple-touch-icon.png"
rsvg-convert -w 128 logo.svg -o "$out/emoji/no_junior_panic.png"
sed 's/viewBox="0 0 512 512"/viewBox="74 80 364 364"/' face.svg > "${TMPDIR:-/tmp}/face-emoji.svg"
rsvg-convert -w 128 "${TMPDIR:-/tmp}/face-emoji.svg" -o "$out/emoji/junior_panic.png"
