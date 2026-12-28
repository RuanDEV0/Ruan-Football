#!/usr/bin/env bash
# Motivo: OUT, CODE e TMP vêm de lib.sh (SC2154); funções test_* são chamadas pelo runner (SC2317).
# shellcheck disable=SC2154,SC2317

# Na CI o ffmpeg pode não existir; o pipeline só roda na máquina que tem o original.
has_ffmpeg() { command -v ffmpeg >/dev/null; }
convert() { "$REPO_ROOT/scripts/assets-video.sh" "$TMP/original.mp4" --out "$TMP/video" --poster-at 0.5; }
setup() {
  ffmpeg -loglevel error -y -f lavfi -i testsrc=s=640x360:d=1 -f lavfi -i sine=d=1 \
    -metadata location="+02.8-060.6/" -c:v libx264 -c:a aac -shortest "$TMP/original.mp4"
  mkdir -p "$TMP/video"
}

test_video_prepares_versions_without_touching_the_original() {
  has_ffmpeg || return 0
  setup
  echo WEBVTT > "$TMP/video/penalti.pt-BR.vtt"
  local before
  before=$(sha256sum "$TMP/original.mp4")
  run convert
  assert_code 0
  [ "$before" = "$(sha256sum "$TMP/original.mp4")" ] || fail "original alterado"
  assert_file "$TMP/video/penalti-1080p.mp4"
  assert_file "$TMP/video/penalti-720p.mp4"
  assert_file "$TMP/video/penalti-poster.jpg"
  run ffprobe -v error -show_entries format_tags "$TMP/video/penalti-1080p.mp4"
  assert_not_contains "+02.8"
}

test_video_requires_captions() {
  has_ffmpeg || return 0
  setup
  run convert
  assert_code 1
  assert_contains "legenda ausente"
}

test_video_refuses_missing_original() {
  run "$REPO_ROOT/scripts/assets-video.sh" "$TMP/nao-existe.mp4"
  assert_code 2
}
