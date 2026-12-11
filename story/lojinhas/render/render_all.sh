#!/usr/bin/env bash
# render_all.sh EP [WORKERS] [QUALITY] — full pipeline: frames (parallel, resumable) -> audio -> voices -> mix + encode.
# Size: W=1080 H=1920 render/render_all.sh ep02   (default 4K 2160x3840). VS=0 skips the VoiceStudio narrator.
# SwiftShader uses about one core per browser, so one worker per core. Re-run to resume after an interruption.
set -euo pipefail
cd "$(dirname "$0")/.."
EP=${1:-ep01}; N=${2:-$(nproc)}; Q=${3:-final}; W=${W:-2160}; H=${H:-3840}; OUT=out/$EP
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
TOTAL=$(( 60 * 30 ))
mkdir -p "$OUT/frames" "$OUT/logs"
for ((i = 0; i < N; i++)); do
  # contiguous blocks; scenes differ in cost (the chase is ~3x slower), so idle cores can take the tail of a slow block with --resume
  node render/render.mjs "$EP" --frames --from $(( i * TOTAL / N )) --to $(( (i + 1) * TOTAL / N )) --w $W --h $H --q "$Q" --out "$OUT/frames" --resume > "$OUT/logs/worker$i.log" 2>&1 &
done
wait
node render/render.mjs "$EP" --audio --w 180 --h 320 --out "$OUT"
if [ "${VS:-1}" = 1 ]; then python3 render/voicestudio_tts.py "$OUT"; fi
python3 render/voices.py "$OUT"
python3 render/mix.py "$OUT" --name "$EP"
