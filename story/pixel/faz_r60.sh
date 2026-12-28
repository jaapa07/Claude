# faz_r60.sh : monta heroi/ritmo60/consegue_acompanhar_60s.mp4
set -eo pipefail; cd "$(dirname "$0")/.."; D=heroi/ritmo60; P=1800; python3 pixel/ritmo60.py $D
rm -rf $D/frames; for k in 0 1 2; do node engine/render.js $D/film.html $D/frames --from $((k*600)) --to $((k*600+600)) --force --quality 95 > $D/log$k.txt & done; wait; grep -h "PAGE ERR" $D/log?.txt || true; rm -f $D/log?.txt; [ $(ls $D/frames | wc -l) = $P ]
G=$(ffmpeg -hide_banner -i $D/trilha.wav -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print -14-$2}')
ffmpeg -v error -y -framerate 30 -i $D/frames/f%05d.jpg -i $D/trilha.wav -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -af "volume=${G}dB,alimiter=limit=0.84:level=false,aresample=48000" -c:v libx264 -preset medium -crf 18 -maxrate 6000k -bufsize 12000k -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" -c:a aac -b:a 192k -t 60 -movflags +faststart $D/consegue_acompanhar_60s.mp4; ls -la $D/*.mp4
