#!/usr/bin/env bash
# Prepara o vídeo do pênalti para publicação (plano 3.9; docs/ai/guides/assets.md, “Vídeo”).
# O original só é lido: 1080p sai por cópia dos fluxos, sem recompressão, e 720p é uma versão leve.
#
# Uso: pnpm assets:video ORIGINAL [--out DIR] [--poster-at SEGUNDOS]
# Sai com 1 se o resultado passar do orçamento, perder o áudio ou faltar a legenda.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out="$root/public/video"
poster_at=3.73
source_file=
MAX_1080P_BYTES=$((8 * 1000 * 1000))
while [ $# -gt 0 ]; do
  case "$1" in
    --out) out=$2; shift 2 ;;
    --poster-at) poster_at=$2; shift 2 ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) source_file=$1; shift ;;
  esac
done
[ -f "$source_file" ] || { echo "original não encontrado: ${source_file:-informe o arquivo}" >&2; exit 2; }
mkdir -p "$out"
case "$(realpath "$source_file")" in
  "$(realpath "$root")"/*) echo "o original deve ficar fora do repositório: $source_file" >&2; exit 2 ;;
esac

# -map_metadata -1: a gravação pessoal pode trazer local e aparelho.
common=(-hide_banner -loglevel error -y)
ffmpeg "${common[@]}" -i "$source_file" -map 0:v:0 -map 0:a:0? -c copy -map_metadata -1 \
  -movflags +faststart "$out/penalti-1080p.mp4"
ffmpeg "${common[@]}" -i "$source_file" -map 0:v:0 -map 0:a:0? -vf scale=-2:720 \
  -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a copy -map_metadata -1 \
  -movflags +faststart "$out/penalti-720p.mp4"
ffmpeg "${common[@]}" -ss "$poster_at" -i "$source_file" -frames:v 1 -vf scale=1280:-2 -q:v 5 \
  -map_metadata -1 "$out/penalti-poster.jpg"

failed=0
count_audio() { ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$1" | wc -l; }
size=$(stat -c %s "$out/penalti-1080p.mp4")
if [ "$size" -gt "$MAX_1080P_BYTES" ]; then
  echo "1080p com $size bytes, acima do orçamento de $MAX_1080P_BYTES" >&2
  failed=1
fi
for name in penalti-1080p.mp4 penalti-720p.mp4; do
  if [ "$(count_audio "$source_file")" -ne "$(count_audio "$out/$name")" ]; then
    echo "$name perdeu o áudio do original" >&2
    failed=1
  fi
done
if [ ! -f "$out/penalti.pt-BR.vtt" ]; then
  echo "legenda ausente: $out/penalti.pt-BR.vtt" >&2
  failed=1
fi
stat -c '%n: %s bytes' "$out"/penalti*
exit "$failed"
