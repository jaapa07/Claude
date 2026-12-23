#!/bin/bash
# faz.sh SERIE EP : desenha o episódio em 4 partes paralelas, junta com o som e salva em videos/SERIE/epN.mp4 (precisa de voz.py e som.py antes)
set -e; cd "$(dirname "$0")/.."; s=$1; e=$2; d=build/$s/ep$e; mkdir -p videos/$s; rm -f $d/p?.mp4; ids=()
for i in 0 1 2 3; do FAIXA=$i/4 node motor/render.js $s $e & ids+=($!); done; for p in "${ids[@]}"; do wait $p; done
printf "file 'p%d.mp4'\n" 0 1 2 3 > $d/lista.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $d/lista.txt -i $d/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart videos/$s/ep$e.mp4
echo "$s ep$e: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 videos/$s/ep$e.mp4)"
