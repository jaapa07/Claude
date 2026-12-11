#!/bin/sh
# Render final de um episódio (vertical 1080×1920, 24 fps), em fila global: sh tools/render_ep.sh <pasta-do-episódio>
# Faz vídeo → mix.py → mux → capa.jpg (quadro 0) → out/contato.jpg
set -e
P=$(cd "$1" && pwd); N=$(basename "$P")
LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; export LIB PATH=/home/user/bin:$PATH LEMO_ANGLE=swiftshader LEMO_PAGE_TIMEOUT=900000
mkdir -p "$P/out"; echo "na fila $(date +%T)" > "$P/out/render.log"
exec 9>/home/user/.render.lock; flock 9
cd "$LIB"
node core/render/video.mjs "$P" --fps 24 --workers 4 --q "ssaa=1" --size 1080x1920 --out "$P/out/video.mp4" >> "$P/out/render.log" 2>&1
.venv/bin/python "$P/mix.py" >> "$P/out/render.log" 2>&1
sh core/render/mux.sh "$P/out/video.mp4" "$P/out/mix.wav" "$P/$N.mp4" 24 0 >> "$P/out/render.log" 2>&1
ffmpeg -loglevel error -y -i "$P/$N.mp4" -frames:v 1 -q:v 2 "$P/capa.jpg"
ffmpeg -loglevel error -y -i "$P/$N.mp4" -vf "fps=1/3,scale=216:-1,tile=10x3" -frames:v 1 "$P/out/contato.jpg"
echo "PRONTO $P/$N.mp4" >> "$P/out/render.log"
