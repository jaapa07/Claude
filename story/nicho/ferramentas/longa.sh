# longa.sh ID [--nq] : episódio completo; quadros em 4 processos por blocos, trilha e mp4
cd /home/user/Claude/story; S=/tmp/claude-0/s/148882327810/scratchpad; I=$1; F=$S/fr/$I; mkdir -p "$F"; t0=$(date +%s)
D=$(python3 -c "import json;print(json.load(open('nicho/$I/tempos.json'))['DUR'])"); N=$(python3 -c "import math;print(math.floor($D*30))")
if [ "$2" != "--nq" ]; then P=$(( (N+3)/4 )); for k in 0 1 2 3; do a=$((k*P)); b=$((a+P)); [ $b -gt $N ] && b=$N; node engine/render.js nicho/$I.html $F --from $a --to $b --force --quality 94 > $S/fr/$I.$k.log 2>&1 & done; fi
$S/fw/bin/python nicho/trilhas.py $I; wait; n=$(ls $F | grep -c '^f.*jpg'); [ "$n" -ge "$N" ] || { echo "QUADROS: $n de $N"; tail -3 $S/fr/$I.*.log; exit 1; }
G=$(ffmpeg -hide_banner -i nicho/$I/trilha.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print -14-$2}')
ffmpeg -v error -y -framerate 30 -i $F/f%05d.jpg -i nicho/$I/trilha.wav -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -af "volume=${G}dB,alimiter=limit=0.84:level=false,aresample=48000" -c:v libx264 -preset medium -crf 19 -maxrate 9000k -bufsize 18000k -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" -c:a aac -b:a 192k -ac 2 -t $D -movflags +faststart nicho/$I/$I.mp4
echo "$I $(( $(date +%s)-t0 ))s $(ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration,size -of csv=p=0 nicho/$I/$I.mp4 | tr '\n' ' ')"; ffmpeg -hide_banner -i nicho/$I/$I.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 | tr '\n' ' '; echo PRONTO
