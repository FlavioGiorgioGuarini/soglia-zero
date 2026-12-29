#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
case "${1:-}" in 0[1-9]|1[0-5]) ;; *) echo "Usa 01–15 e il percorso assoluto del master"; exit 2 ;; esac
test -f "$2"
mkdir -p src/licensed .local/masters
wav=.local/masters/$1.wav
ffmpeg -v error -n -i "$2" -map 0:a:0 -vn -map_metadata -1 -c:a pcm_s24le "$wav"
ffmpeg -v error -n -i "$wav" -ac 2 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "src/licensed/$1.m4a"
ffmpeg -v error -n -i "$wav" -ac 2 -ar 48000 -c:a vorbis -strict experimental -b:a 160k "src/licensed/$1.ogg"
for f in "$wav" "src/licensed/$1.m4a" "src/licensed/$1.ogg";do ffprobe -v error -show_entries stream=codec_name,duration "$f";done
