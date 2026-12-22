#!/bin/bash
# faz.sh epN: cover (still + 4 s animated clip), the whole film with 4 workers, encodes and the copy to post
cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g); D=vento/$1; n=$1; set -e
rm -rf $D/frames $D/cover $D/capa; mkdir -p $D/frames
node engine/render.js "$D/film.html#cover" $D/cover > $D/cover.log 2>&1; cp $(ls $D/cover/*.jpg | head -1) $D/cover.jpg
T=$(python3 -c "import json,re;T=json.loads(re.sub(r'^\s*window\.TIMING\s*=\s*|;\s*$','',open('$D/timing.js').read().strip()));print(int((T['voice_end']+3)*30+.999))")
q=$(( (T+3)/4 )); P=""; for i in 0 1 2 3; do A=$((i*q)); B=$(((i+1)*q)); [ $B -gt $T ] && B=$T; taskset -c ${CPUS:-0-3} node engine/render.js $D/film.html $D/frames --from $A --to $B > $D/r$i.log 2>&1 & P="$P $!"; done; for p in $P; do wait $p; done
python3 engine/encode.py $D > $D/encode.log 2>&1
X="-x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv"
ffmpeg -y -loglevel error -i $D/${n}_master.mp4 -c:v libx264 -preset medium -crf 24 -maxrate 4200k -bufsize 8400k $X -c:a copy -movflags +faststart $D/${n}_hd.mp4
node engine/render.js "$D/film.html#capa" $D/capa > $D/capa.log 2>&1; F=$(ls $D/capa | grep -m1 jpg | sed -E 's/[0-9]+\.jpg/%0'$(ls $D/capa | grep -m1 jpg | grep -oE '[0-9]+\.jpg' | tr -d '.jpg' | wc -c | awk '{print $1-1}')'d.jpg/')
ffmpeg -y -loglevel error -framerate 30 -i "$D/capa/$F" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -movflags +faststart $D/capa_animada.mp4
echo "PRONTO $n $T quadros"; ls -la $D/*.mp4 $D/cover.jpg
