#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
DIST_DIR="${1:-${REPO_ROOT}/dist}"

if [[ ! -d "${DIST_DIR}" ]]; then
  echo "Error: build output does not exist: ${DIST_DIR}" >&2
  exit 1
fi

for tool in ffmpeg exiftool qpdf magick file; do
  if ! command -v "${tool}" >/dev/null 2>&1; then
    echo "Error: ${tool} is required to prepare site assets but was not found in PATH." >&2
    exit 1
  fi
done

# Vite has already copied public/ to dist/. Work only on the files that will be served.
if [[ -d "${DIST_DIR}/assets" ]]; then
  "${SCRIPT_DIR}/generate-video-posters.sh" "${DIST_DIR}/assets"
fi

TEMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TEMP_DIR}"' EXIT

image_count=0
video_count=0
pdf_count=0

while IFS= read -r -d '' asset; do
  case "${asset}" in
    */.DS_Store|*/._*)
      rm -f -- "${asset}"
      continue
      ;;
  esac

  extension="$(printf '%s' "${asset##*.}" | tr '[:upper:]' '[:lower:]')"
  case "${extension}" in
    jpg|jpeg|png|webp|gif|tif|tiff|heic|heif|avif)
      # Keep color profiles, and restore non-default orientation after clearing tags.
      orientation="$(exiftool -s3 -n -Orientation -- "${asset}")"
      exiftool -q -q -overwrite_original -all= --icc_profile:all -- "${asset}"
      if [[ "${orientation}" =~ ^[2-8]$ ]]; then
        exiftool -q -q -overwrite_original "-Orientation#=${orientation}" -- "${asset}"
      fi
      image_count=$((image_count + 1))
      ;;
    ico|bmp)
      # ExifTool cannot write ICO. ImageMagick rewrites every embedded icon image.
      output="${TEMP_DIR}/image.${extension}"
      magick "${asset}" -strip "${output}"
      mv -f -- "${output}" "${asset}"
      image_count=$((image_count + 1))
      ;;
    mp4|mov|m4v|webm|mkv|avi|ogv)
      output="${TEMP_DIR}/video.${extension}"
      # Keep playable audio, video and subtitle streams, dropping timed data,
      # chapters, container tags and per-stream tags without re-encoding.
      ffmpeg -hide_banner -loglevel error -i "${asset}" \
        -map '0:v?' -map '0:a?' -map '0:s?' \
        -map_metadata -1 -map_chapters -1 \
        -metadata creation_time= -metadata:s creation_time= -metadata:s handler_name= \
        -c copy -y "${output}"
      mv -f -- "${output}" "${asset}"
      video_count=$((video_count + 1))
      ;;
    pdf)
      output="${TEMP_DIR}/document.pdf"
      # ExifTool clears Info fields including ModDate; qpdf then writes a new
      # document so the old values cannot be recovered from a PDF update.
      exiftool -q -q -overwrite_original -all= -- "${asset}"
      qpdf --warning-exit-0 --remove-info --remove-metadata "${asset}" "${output}"
      qpdf --check "${output}" >/dev/null
      mv -f -- "${output}" "${asset}"
      pdf_count=$((pdf_count + 1))
      ;;
    svg)
      echo "Error: SVG metadata stripping is not configured for ${asset}." >&2
      exit 1
      ;;
    *)
      mime_type="$(file -b --mime-type -- "${asset}")"
      case "${mime_type}" in
        image/*|video/*|application/pdf)
          echo "Error: unsupported media file: ${asset} (${mime_type})." >&2
          exit 1
          ;;
      esac
      ;;
  esac
done < <(find "${DIST_DIR}" -type f -print0)

echo "Prepared ${image_count} image(s), ${video_count} video(s), and ${pdf_count} PDF(s) in ${DIST_DIR}."
