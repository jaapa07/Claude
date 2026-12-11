#!/bin/sh
# Produce one episode end to end:  sh scripts/produce.sh episodes/<ep> [preview|fhd|uhd] [workers]
# timeline (+ lip-sync) → mix (score + SFX + voices) → picture (deterministic, 30 fps) → mux (AAC, −14 LUFS) → cover + contact sheet
# → renders/<ep>-<profile>.mp4. Waits for the global render lock so only one heavy render runs at a time. Log: <ep>/out/produce.log
set -e
P=$(cd "$1" && pwd); N=$(basename "$P"); PROF=${2:-fhd}; WK=${3:-4}
ROOT=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}
export PATH=/home/user/bin:$PATH PYTHONPATH="$ROOT/engine/audio:$PYTHONPATH"
mkdir -p "$P/out" "$ROOT/renders"; LOG="$P/out/produce.log"; echo "na fila $(date +%T) ($PROF)" > "$LOG"
exec 9>/home/user/.render.lock; flock 9
echo "início $(date +%T)" >> "$LOG"
"$LIB/.venv/bin/python" "$ROOT/scripts/timeline.py" "$P" >> "$LOG" 2>&1
"$LIB/.venv/bin/python" "$P/mix.py" >> "$LOG" 2>&1
node "$ROOT/scripts/render.mjs" "$P" --profile "$PROF" --fps 30 --workers "$WK" --out "$P/out/video-$PROF.mp4" >> "$LOG" 2>&1
sh "$ROOT/scripts/mux.sh" "$P/out/video-$PROF.mp4" "$P/out/mix.wav" "$ROOT/renders/$N-$PROF.mp4" 30 0 >> "$LOG" 2>&1
ffmpeg -loglevel error -y -i "$ROOT/renders/$N-$PROF.mp4" -frames:v 1 -q:v 2 "$P/capa.jpg"
ffmpeg -loglevel error -y -i "$ROOT/renders/$N-$PROF.mp4" -vf "fps=1/3,scale=216:-1,tile=10x3" -frames:v 1 "$P/out/contato.jpg"
rm -f "$P/out/video-$PROF.mp4"
echo "PRONTO $ROOT/renders/$N-$PROF.mp4" >> "$LOG"
