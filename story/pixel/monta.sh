# monta.sh N : vozes prontas -> tempos, quadros, som 8-bit, abertura de 3 s e o mp4 final em heroi/pixN/so_uma_vida_epNN.mp4
set -eo pipefail; cd "$(dirname "$0")/.."; n=$1; e=pix$n; D=heroi/$e; C=$D/capa; F=$D/so_uma_vida_ep$(printf %02d $n).mp4; mkdir -p $C
python engine/voice.py $D 2>&1 | grep -E "WARNING|narration" || true
TOT=$(node engine/render.js $D/film.html $D/stills --at 0 | grep -o "TOTAL = [0-9]*" | grep -o "[0-9]*$"); P=$((TOT*30)); echo "TOTAL $TOT s"
rm -rf $D/frames; for k in 0 1 2; do node engine/render.js $D/film.html $D/frames --from $((P*k/3)) --to $((P*(k+1)/3)) --force --quality 95 >/dev/null & done; wait; [ $(ls $D/frames | wc -l) = $P ]
python3 pixel/chip.py $D $TOT; python engine/sound.py $D $TOT 2>&1 | grep -E "LUFS|WARNING|sfx" || true
sed "s#../../pixel/ep$n.js#../../../pixel/capa.js#;s#../../engine#../../../engine#;/timing.js/s#<script src=\"timing.js\"></script>##" $D/film.html > $C/film.html
rm -rf $C/frames; node engine/render.js $C/film.html $C/frames --force --quality 95 >/dev/null; [ $(ls $C/frames | wc -l) = 90 ]
echo 'window.TIMING = {"lines": []};' > $C/timing.js; echo '[{"at":0,"mood":"titulo"}]' > $C/music.json
echo '{"mixkit":false,"roomtone":false,"music":"off","bed":[{"at":0,"level":0}],"sfx":[{"at":0,"type":"file:fx/music.wav","vol":0.5},{"at":1.2,"type":"file:fx/start.wav","vol":0.8},{"at":1.2,"type":"file:fx/explode.wav","vol":0.7},{"at":2.4,"type":"file:fx/pronto.wav","vol":0.5}]}' > $C/sfx.json
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.0002*random(0):s=48000:d=3" -c:a pcm_s16le $C/narration.wav; python3 pixel/chip.py $C 3; python engine/sound.py $C 3 2>&1 | grep LUFS || true
printf "file '%s'\n" $(ls -d $PWD/$C/frames/*.jpg $PWD/$D/frames/*.jpg) | sed 's/$/\nduration 0.0333333/' > $C/lista.txt
ffmpeg -v error -y -r 30 -f concat -safe 0 -i $C/lista.txt -i $C/mix.wav -i $D/mix.wav -filter_complex "[0:v]setpts=N/30/TB,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[v];[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=3,atrim=0:3,afade=t=out:st=2.85:d=0.15[a];[2:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1[o]" -map "[v]" -map "[o]" -r 30 -c:v libx264 -preset slow -crf 18 -maxrate 5000k -bufsize 10000k -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" -c:a aac -b:a 160k -shortest -movflags +faststart $F
ls -la $F; ffprobe -v error -show_entries format=duration -of csv=p=0 $F
