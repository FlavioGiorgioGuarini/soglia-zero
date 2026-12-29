#!/bin/sh
# Local use only. Each argument must be a directly supplied, approved recording.
set -eu
cd "$(dirname "$0")/.."
if [ "$#" -ne 2 ]; then echo "Uso dalla radice: sh tools/import-audio.sh 01 /percorso/registrazione.wav"; exit 2; fi
case "$1" in 0[1-9]|1[0-4]) ;; *) exit 2 ;; esac
test -f "$2"
mkdir -p src/licensed
ffmpeg -hide_banner -loglevel error -n -i "$2" -map 0:a:0 -vn -map_metadata -1 -c:a libmp3lame -b:a 160k -ar 44100 "src/licensed/$1.mp3"
ffprobe -v error -show_entries stream=codec_name,duration "src/licensed/$1.mp3"
