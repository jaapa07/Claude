# capa.sh pasta_da_serie prefixo N : abertura de 3 s (capa animada) + episódio -> heroi/<prefixo>N/<série>_ep0N.mp4
set -eo pipefail; cd "$(dirname "$0")/.."; s=$1; e=$2$3; n=$3; D=heroi/$e; C=$D/capa; F=$D/${s}_ep$(printf %02d $n).mp4; mkdir -p $C
{ sed '/<script src="timing.js">/d;/<script type="module">/,$d;s#\.\./\.\./engine#../../../engine#g' $D/film.html; echo "<script type=\"module\">import { capa } from '../../../$s/capa.js'; capa($n);</script></body></html>"; } > $C/film.html
if [ "$SO_CAPA" = 1 ]; then rm -rf $C/st; node engine/render.js $C/film.html $C/st --at ${T:-0,1.3,2.6} | tail -1; exit; fi
if [ ! -f $C/capa.mp4 ] || [ ! -f $C/mix.wav ] || [ $s/capa.js -nt $C/capa.mp4 ]; then rm -rf $C/frames
node engine/render.js $C/film.html $C/frames --from 0 --to 45 --force >/dev/null & node engine/render.js $C/film.html $C/frames --from 45 --to 90 --force >/dev/null & wait
[ "$(ls $C/frames | wc -l)" = 90 ]
echo 'window.TIMING = {"lines": []};' > $C/timing.js; echo '[{"at": 0, "mood": "epic"}]' > $C/music.json; cp $s/capa_sfx.json $C/sfx.json
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.0002*random(0):s=48000:d=3" -c:a pcm_s16le $C/narration.wav
python3 heroi/music.py $C 3 | tail -1; python engine/sound.py $C 3 2>&1 | tail -3
ffmpeg -v error -y -framerate 30 -i $C/frames/f%05d.jpg -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -frames:v 90 -c:v libx264 -preset slow -crf 22 -maxrate 6000k -bufsize 6000k -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" $C/capa.mp4; fi
ffmpeg -v error -y -i $D/$e.mp4 -map 0:v -c copy $C/ep.mp4; printf "file 'capa.mp4'\nfile 'ep.mp4'\n" > $C/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i $C/lista.txt -i $C/mix.wav -i $D/mix.wav -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=3,atrim=0:3,afade=t=out:st=2.85:d=0.15[a];[2:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]concat=n=2:v=0:a=1[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart $F
rm -f $C/ep.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 $F
