#!/bin/bash
# faz.sh EP step : som (narration, timing, score) | video (frames, mp4, cover)
# PY = a python with faster-whisper + numpy; WAV = folder of the raw lines (EP_NN.wav); TMP = scratch folder
set -e; A=$(cd "$(dirname "$0")" && pwd); E=$1; D=$A/ep$E; export HF_HUB_OFFLINE=1; cd $A/..
NOME=a-torre-t2-ep$((E-7)); [ $E -lt 15 ] || NOME=a-torre-t3-ep$((E-14)) # ep8..14 = season 2, ep15..21 = season 3
if [ $2 = som ]; then
  python3 torre/voz.py $E $WAV; $PY engine/voice.py $D > $TMP/voice$E.log 2>&1; $PY ese/v2/env.py $D
  NODE_PATH=$(npm root -g) node torre/sons.js $E; $PY torre/audio.py $D
else
  N=$(node -e "console.log(Math.round(JSON.parse(require('fs').readFileSync('$D/sons.json')).total*30))"); F=$TMP/f$E; rm -rf $F; mkdir -p $F; P=${3:-3}
  for ((i=0;i<P;i++)); do node engine/render.js torre/ep$E/film.html $F --from $((N*i/P)) --to $((N*(i+1)/P)) --force > $F/log$i 2>&1 & done; wait
  n=$(ls $F | grep -c '^[a-z_]*[0-9]*\.jpg$'); echo "ep$E frames $n/$N"; [ $n -ge $N ]
fi
[ $2 = som ] || { ffmpeg -y -loglevel error -framerate 30 -i $F/f%05d.jpg -i $D/mix.wav -c:v libx264 -preset medium -crf 21 -maxrate 3800k -bufsize 7600k -pix_fmt yuv420p -c:a aac -b:a 160k -t $(node -e "console.log(JSON.parse(require('fs').readFileSync('$D/sons.json')).total)") -movflags +faststart $D/$NOME.mp4
  node engine/render.js torre/ep$E/film.html#cover $F/c --at 1 --quality 93 > /dev/null; mv $F/c/at_*.jpg $D/capa.jpg; rm -rf $F; ls -la $D/*.mp4; }
