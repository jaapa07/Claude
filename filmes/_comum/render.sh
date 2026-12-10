#!/bin/sh
# Render final de um filme, em fila (um render por vez na máquina): sh render.sh <pasta-do-filme> [workers]
# Ao terminar: mix (se mix.py existir), mux, capa.jpg (quadro 0) e folha de contato out/contato.jpg.
set -e
P=$(cd "$1" && pwd); W=${2:-4}; N=$(basename "$P")
LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; export LIB PATH=/home/user/bin:$PATH LEMO_ANGLE=swiftshader LEMO_PAGE_TIMEOUT=900000
mkdir -p "$P/out"; echo "na fila $(date +%T)" > "$P/out/render.log"
exec 9>/home/user/.render.lock; flock 9
cd "$LIB"
node core/render/video.mjs "$P" --fps 24 --workers $W --q "ssaa=1" --out "$P/out/video.mp4" >> "$P/out/render.log" 2>&1
[ -f "$P/mix.py" ] && .venv/bin/python "$P/mix.py" >> "$P/out/render.log" 2>&1
sh core/render/mux.sh "$P/out/video.mp4" "$P/out/mix.wav" "$P/$N.mp4" 24 0 >> "$P/out/render.log" 2>&1
ffmpeg -loglevel error -y -i "$P/$N.mp4" -frames:v 1 -q:v 2 "$P/capa.jpg"
ffmpeg -loglevel error -y -i "$P/$N.mp4" -vf "fps=1/3,scale=320:-1,tile=6x5" -frames:v 1 "$P/out/contato.jpg"
echo "PRONTO $P/$N.mp4" >> "$P/out/render.log"
