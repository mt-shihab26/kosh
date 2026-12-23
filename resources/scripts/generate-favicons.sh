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
shortcuts="$root/resources/assets/shortcuts"

background="#C70036"
foreground="#FFF1F2"
logo_percent=62
# Android crops maskable icons to a circle, so the logo has to stay inside the middle 80%.
maskable_percent=52
shortcut_percent=56
required_tools=(rsvg-convert magick)

favicon_ico="favicon.ico"
favicon_16="favicon-16x16.png"
favicon_32="favicon-32x32.png"
favicon_48="favicon-48x48.png"
apple_touch_icon="apple-touch-icon.png"
android_chrome_192="android-chrome-192x192.png"
android_chrome_512="android-chrome-512x512.png"
android_chrome_maskable="android-chrome-maskable-512x512.png"

for tool in "${required_tools[@]}"; do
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

create_png() {
    local size="$1" output="$2" percent="${3:-$logo_percent}" source="${4:-$logo}"
    # An even logo size keeps it centred on whole pixels.
    local inner=$(((size * percent / 100 + 1) / 2 * 2))

    rsvg-convert --width "$inner" --height "$inner" --keep-aspect-ratio "$source" --output "$work/logo.png"
    magick -size "${size}x${size}" "xc:$background" \
        \( "$work/logo.png" -fill "$foreground" -colorize 100 \) \
        -gravity center -composite -strip "PNG32:$output"
}

bundle_ico() {
    local output="$1"
    shift

    magick "$@" "$output"
}

create_png 16 "$work/$favicon_16"
create_png 32 "$work/$favicon_32"
create_png 48 "$work/$favicon_48"
create_png 180 "$work/$apple_touch_icon"
create_png 192 "$work/$android_chrome_192"
create_png 512 "$work/$android_chrome_512"
create_png 512 "$work/$android_chrome_maskable" "$maskable_percent"
bundle_ico "$work/$favicon_ico" "$work/$favicon_16" "$work/$favicon_32" "$work/$favicon_48"

for icon in "$favicon_ico" "$favicon_16" "$favicon_32" "$apple_touch_icon" "$android_chrome_192" "$android_chrome_512" "$android_chrome_maskable"; do
    cp "$work/$icon" "$public/$icon"
    echo "public/$icon"
done

for shortcut in "$shortcuts"/*.svg; do
    icon="shortcut-$(basename "$shortcut" .svg).png"
    create_png 96 "$public/$icon" "$shortcut_percent" "$shortcut"
    echo "public/$icon"
done
