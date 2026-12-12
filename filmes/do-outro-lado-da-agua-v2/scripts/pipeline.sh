#!/bin/sh
# Season pipeline: for each episode, wait for its voices (voices/dur.json), fit gaps, produce (fhd), then a ~6 Mb/s delivery copy
# renders/<ep>.mp4.  sh scripts/pipeline.sh ep02 ep03 ...   Log: renders/pipeline.log
cd "$(dirname "$0")/.."; ROOT=$(pwd); PY=/home/user/lemomo-ai/lemo-opuscar/.venv/bin/python; export PATH=/home/user/bin:$PATH
for e in "$@"; do P=$(ls -d episodes/$e-*); N=$(basename $P)
  while [ ! -f $P/voices/${WAITF:-dur.json} ]; do sleep 60; done
  echo "== $N $(date +%T)"
  TL_NOCHECK=1 $PY scripts/timeline.py $P >/dev/null && $PY scripts/fitgaps.py $P && $PY scripts/timeline.py $P | tail -1 || { echo "ERRO timeline $N"; continue; }
  sh scripts/produce.sh $P fhd 4 || { echo "ERRO produce $N"; tail -5 $P/out/produce.log; continue; }
  F=renders/$N-fhd.mp4; T=$ROOT/renders/.x264-$N
  nice ffmpeg -v error -y -i $F -c:v libx264 -preset slow -b:v 6M -pass 1 -passlogfile $T -an -f null /dev/null &&
  nice ffmpeg -v error -y -i $F -c:v libx264 -preset slow -b:v 6M -maxrate 9M -bufsize 12M -pass 2 -passlogfile $T -pix_fmt yuv420p -movflags +faststart -c:a copy renders/$N.mp4
  rm -f $T*; echo "ENTREGA renders/$N.mp4 $(date +%T)"
done; echo "PIPELINE FIM"
