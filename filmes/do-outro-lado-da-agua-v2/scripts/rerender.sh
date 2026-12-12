#!/bin/sh
# Re-render picture only changes (same voices/timing): produce (fhd) + ~6 Mb/s delivery copy for each episode.
# sh scripts/rerender.sh ep01 ep02 ...   Log: renders/rerender.log
cd "$(dirname "$0")/.."; ROOT=$(pwd); export PATH=/home/user/bin:$PATH
for e in "$@"; do P=$(ls -d episodes/$e-*); N=$(basename $P); echo "== $N $(date +%T)"
  sh scripts/produce.sh $P fhd 4 || { echo "ERRO produce $N"; tail -5 $P/out/produce.log; continue; }
  F=renders/$N-fhd.mp4; T=$ROOT/renders/.x264-$N
  nice ffmpeg -v error -y -i $F -c:v libx264 -preset slow -b:v 6M -pass 1 -passlogfile $T -an -f null /dev/null &&
  nice ffmpeg -v error -y -i $F -c:v libx264 -preset slow -b:v 6M -maxrate 9M -bufsize 12M -pass 2 -passlogfile $T -pix_fmt yuv420p -movflags +faststart -c:a copy renders/$N.mp4.tmp.mp4 &&
  mv renders/$N.mp4.tmp.mp4 renders/$N.mp4
  rm -f $T*; echo "ENTREGA renders/$N.mp4 $(date +%T)"
done; echo "RERENDER FIM"
