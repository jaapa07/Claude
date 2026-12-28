# faz_ritmo.sh : monta heroi/ritmo1/bito_no_ritmo_10s.mp4
set -eo pipefail; cd "$(dirname "$0")/.."; D=heroi/ritmo1; python3 pixel/ritmo.py $D
rm -rf $D/frames; for k in 0 1 2; do node engine/render.js $D/film.html $D/frames --from $((k*100)) --to $((k*100+100)) --force --quality 95 > $D/log$k.txt & done; wait; grep -h "PAGE ERR" $D/log?.txt || true; rm -f $D/log?.txt; [ $(ls $D/frames | wc -l) = 300 ]
ffmpeg -v error -y -framerate 30 -i $D/frames/f%05d.jpg -i $D/trilha.wav -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:v libx264 -preset slow -crf 17 -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" -c:a aac -b:a 192k -t 10 -movflags +faststart $D/bito_no_ritmo_10s.mp4; ls -la $D/*.mp4
