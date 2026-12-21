#!/bin/bash
# render.sh EP [workers]: cover, all frames, mp4
cd "$(dirname "$0")/.."; e=$1; n=${2:-2}
node ../engine/render.js "$e/film.html#cover" $e/ctmp >/dev/null 2>&1; mv $e/ctmp/at_0.00.jpg $e/cover.jpg; rmdir $e/ctmp
N=$(node -e "global.window={};require('fs').readFileSync;eval(require('fs').readFileSync('$e/timing.js','utf8'));console.log(Math.round((window.TIMING.voice_end+3)*30))")
for ((i=0;i<n;i++)); do node ../engine/render.js $e/film.html $e/frames --from $((N*i/n)) --to $((N*(i+1)/n)) --force > $e/r$i.log 2>&1 & done; wait
python3 ../engine/encode.py $e > $e/enc.log 2>&1; echo "$e ok $N"
