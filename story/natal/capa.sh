# capa.sh N : abertura de 3 s (capa animada) + episódio -> heroi/natN/chule_ep0N.mp4 (rodar de qualquer pasta)
set -eo pipefail; cd "$(dirname "$0")/.."; n=$1; D=heroi/nat$n; C=$D/capa; F=$D/$([ $n = 1 ] && echo noite_infeliz || echo natal_40_graus).mp4; mkdir -p $C
{ sed '/<script src="timing.js">/d;/<script type="module">/,$d;s#\.\./\.\./engine#../../../engine#g' $D/film.html; echo "<script type=\"module\">import { capa } from '../../../natal/capa.js'; capa($n);</script></body></html>"; } > $C/film.html
if [ ! -f $C/capa.mp4 ] || [ ! -f $C/mix.wav ] || [ natal/capa.js -nt $C/capa.mp4 ]; then rm -rf $C/frames
node engine/render.js $C/film.html $C/frames --from 0 --to 45 --force >/dev/null & node engine/render.js $C/film.html $C/frames --from 45 --to 90 --force >/dev/null & wait
[ "$(ls $C/frames | wc -l)" = 90 ]
echo 'window.TIMING = {"lines": []};' > $C/timing.js
echo '[{"at": 0, "mood": "epic"}]' > $C/music.json
cat > $C/sfx.json <<J
{"mixkit": false, "roomtone": false, "music": "off", "bed": [{"at": 0, "level": 0.3}], "sfx": [{"at": 0, "type": "file:fx/music.wav", "vol": 0.55}, {"at": 0, "type": "boom", "vol": 0.7}, {"at": 0.1, "type": "growl", "vol": 0.6}, {"at": 0.4, "type": "whoosh", "vol": 0.7}, {"at": 0.75, "type": "boom", "vol": 1}, {"at": 0.8, "type": "hit", "vol": 1}, {"at": 1.3, "type": "sting", "vol": 0.6}, {"at": 2.2, "type": "whoosh", "vol": 0.8}]}
J
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.0002*random(0):s=48000:d=3" -c:a pcm_s16le $C/narration.wav
python3 heroi/music.py $C 3 | tail -1; python engine/sound.py $C 3 2>&1 | tail -3
ffmpeg -v error -y -framerate 30 -i $C/frames/f%05d.jpg -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -frames:v 90 -c:v libx264 -preset slow -crf 22 -maxrate 6000k -bufsize 6000k -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" $C/capa.mp4; fi
# junta: a imagem é copiada; o som é emendado e codificado uma vez só
ffmpeg -v error -y -i $D/nat$n.mp4 -map 0:v -c copy $C/ep.mp4
printf "file 'capa.mp4'\nfile 'ep.mp4'\n" > $C/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i $C/lista.txt -i $C/mix.wav -i $D/mix.wav -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=3,atrim=0:3,afade=t=out:st=2.85:d=0.15[a];[2:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart $F
rm -f $C/ep.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 $F
