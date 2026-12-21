#!/bin/bash
# fecha.sh EP [workers]: approved takes -> captions, mouths, sound, frames, mp4
cd "$(dirname "$0")/.."; e=$1
HF_HUB_OFFLINE=1 python3 ../engine/voice.py $e > $e/voice.log 2>&1 || { tail -5 $e/voice.log; exit 1; }
python3 v2/env.py $e
D=$(node -e "global.window={};eval(require('fs').readFileSync('$e/timing.js','utf8'));console.log((window.TIMING.voice_end+3).toFixed(2))")
python3 ../engine/sound.py $e $D > $e/sound.log 2>&1 || { tail -5 $e/sound.log; exit 1; }
echo "$e: $D s"; [ "$2" = 0 ] || v2/render.sh $e ${2:-3}
