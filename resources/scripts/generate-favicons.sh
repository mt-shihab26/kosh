#!/usr/bin/env bash
#
# Generates the favicon and app icons in public/ from the SVG logo.
# Needs rsvg-convert (librsvg) and magick (ImageMagick 7).
#
# Usage: resources/scripts/generate-favicons.sh [logo.svg]

set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
logo="${1:-$root/resources/assets/logos/logo-mark.svg}"
public="$root/public"

background="#C70036"
foreground="#FFF1F2"
logo_percent=62

for tool in rsvg-convert magick; do
    if ! command -v "$tool" >/dev/null; then
        echo "Missing required tool: $tool" >&2
        exit 1
    fi
done

if [[ ! -f "$logo" ]]; then
    echo "Logo not found: $logo" >&2
    exit 1
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

render() {
    local size="$1" output="$2"
    # An even logo size keeps it centred on whole pixels.
    local inner=$(((size * logo_percent / 100 + 1) / 2 * 2))

    rsvg-convert --width "$inner" --height "$inner" --keep-aspect-ratio "$logo" --output "$work/logo.png"
    magick -size "${size}x${size}" "xc:$background" \
        \( "$work/logo.png" -fill "$foreground" -colorize 100 \) \
        -gravity center -composite -strip "PNG32:$output"
}

render 16 "$work/favicon-16x16.png"
render 32 "$work/favicon-32x32.png"
render 48 "$work/favicon-48x48.png"
render 180 "$work/apple-touch-icon.png"
render 192 "$work/android-chrome-192x192.png"
render 512 "$work/android-chrome-512x512.png"
magick "$work"/favicon-{16x16,32x32,48x48}.png "$work/favicon.ico"

for icon in favicon.ico favicon-16x16.png favicon-32x32.png apple-touch-icon.png \
    android-chrome-192x192.png android-chrome-512x512.png; do
    cp "$work/$icon" "$public/$icon"
    echo "public/$icon"
done
