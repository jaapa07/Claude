#!/bin/sh
# Comprime out/<id>.mp4 para videos/<nome>.mp4 com a capa embutida: tools/finalize.sh <id> <nome>
cd "$(dirname "$0")/.." || exit 1
ffmpeg -y -loglevel error -i "out/$1.mp4" -i "videos/capa-$1.jpg" -map 0:v -map 0:a -map 1 \
  -c:v:0 libx264 -preset slow -crf 23 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k \
  -c:v:1 copy -disposition:v:1 attached_pic -movflags +faststart "videos/$2.mp4"
