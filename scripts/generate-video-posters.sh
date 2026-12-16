#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
ASSETS_DIR="${1:-${REPO_ROOT}/public/assets}"
POSTER_TIME="${POSTER_TIME:-00:00:01}"
MAX_WIDTH="${MAX_WIDTH:-1280}"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg is required but was not found in PATH." >&2
  exit 1
fi

if ! command -v magick >/dev/null 2>&1; then
  echo "Error: ImageMagick (magick) is required but was not found in PATH." >&2
  exit 1
fi

if [[ ! -d "${ASSETS_DIR}" ]]; then
  echo "Error: assets directory does not exist: ${ASSETS_DIR}" >&2
  exit 1
fi

videos=()
while IFS= read -r -d '' video; do
  videos+=("${video}")
done < <(
  find "${ASSETS_DIR}" -type f \
    \( -iname '*.mp4' -o -iname '*.mov' -o -iname '*.m4v' -o -iname '*.webm' \) \
    -print0
)

if [[ ${#videos[@]} -eq 0 ]]; then
  echo "No videos found in ${ASSETS_DIR}."
  exit 0
fi

for video in "${videos[@]}"; do
  poster="${video%.*}-poster.webp"
  echo "Generating ${poster#${REPO_ROOT}/}..."

  ffmpeg \
    -hide_banner \
    -loglevel error \
    -ss "${POSTER_TIME}" \
    -i "${video}" \
    -frames:v 1 \
    -vf "scale='min(${MAX_WIDTH},iw)':-2" \
    -c:v png \
    -f image2pipe \
    - \
    | magick png:- -quality 82 -define webp:method=6 "${poster}"
done

echo "Generated ${#videos[@]} poster image(s)."
