#!/bin/bash
# narration ready -> mix -> render (2 workers) -> encode -> qc
cd "$(dirname "$0")"
need(){ python3 -c "
from beats import EP
import os,sys
sys.exit(0 if all(os.path.exists(f'aud/e$1_{i:02d}.wav') for i in range(len(EP[$1]))) else 1)"; }
for e in 23 22 25 24 27 26; do
  until need $e; do sleep 10; done; sleep 3
  ../tts/venv/bin/python build.py $e > build_$e.log 2>&1 || { echo "BUILD FAIL $e"; continue; }
  N=$(python3 -c "import json;print(round(json.load(open('cfg_e$e.json'))['total']*24))"); H=$((N/2)); echo "$e frames $N $(date +%T)"
  for try in 1 2 3; do
    nice node render.js $e 0 $H fr$e > rr${e}a.log 2>&1 & A=$!; nice node render.js $e $H $N fr$e > rr${e}b.log 2>&1 & B=$!; wait $A $B
    [ $(ls fr$e | wc -l) -ge $N ] && break
  done
  ffmpeg -y -loglevel error -framerate 24 -i fr$e/%05d.jpg -i mix_e$e.wav -vf hqdn3d=1.2:1:3:3 -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 22 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out_e$e.mp4 && echo "DONE $e $(date +%T) $(ls fr$e | wc -l)/$N $(du -m out_e$e.mp4 | cut -f1)MB $(tail -qn1 rr${e}a.log rr${e}b.log | tr '\n' ' ')" 
done
