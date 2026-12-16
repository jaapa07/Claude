#!/usr/bin/env bash
# make.sh AD_DIR : narration + timing -> frames -> mix -> mp4. Needs the per-line wavs and asr.json named in AD_DIR/script.json.
# PY must point at a Python with numpy, soundfile and scipy (the OmniVoice venv has them).
set -euo pipefail
cd "$(dirname "$0")/.."
AD="comerciais/$(basename "$1")"; PY="${PY:-python3}"
$PY comerciais/build_vo.py "$AD"
node comerciais/cuts.js "$AD/film.html" "$AD/cuts.json"
rm -rf "$AD/frames"; node engine/render.js "$AD/film.html" "$AD/frames"
$PY comerciais/mix.py "$AD" 30
$PY engine/encode.py "$AD"
