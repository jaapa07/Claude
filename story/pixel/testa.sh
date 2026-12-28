# testa.sh : monta o teste de 10 s (heroi/pixt/teste_10s.mp4)
set -eo pipefail; cd "$(dirname "$0")/.."; D=heroi/pixt; TOT=10; P=300
python3 - <<'P'
import json,re
T=json.loads(re.sub(r'^\s*window\.TIMING\s*=\s*|;\s*$','',open('heroi/pixt/timing.js').read().strip()))['lines']; c=T[1]['end']+.08; w=lambda i,s:next(x['s'] for x in T[i]['words'] if x['w'].lower()==s)
F=lambda a,t,v:{'at':round(a,3),'type':f'file:fx/{t}.wav','vol':v}
json.dump([{'at':0,'mood':'chefe'},{'at':c+2.62,'mood':'silence'},{'at':c+3.02,'mood':'chefe'}],open('heroi/pixt/music.json','w'))
json.dump({'mixkit':False,'roomtone':False,'music':'off','bed':[{'at':0,'level':0}],'sfx':[{'at':0,'type':'file:fx/music.wav','vol':.36},F(0,'pisa',.3),F(w(0,'manhã')+.2,'fogo',.12),F(w(1,'fome'),'pronto',.35),F(c+.08,'fogo',.4),F(c+.22,'pulo',.5),F(c+.7,'fogo',.4),F(c+.74,'pisa',.35),F(c+1.12,'pisa',.8),F(c+1.14,'dano',.4),F(c+1.51,'explode',.55),F(c+1.98,'pulo',.65),F(c+2.62,'explode',1),F(c+2.62,'quebra',.6),F(c+3.02,'alarme',.4),F(c+3.02,'treme',.6)]},open('heroi/pixt/sfx.json','w'))
P
[ "$1" = som ] || { rm -rf $D/frames; for k in 0 1 2; do node engine/render.js $D/film.html $D/frames --from $((P*k/3)) --to $((P*(k+1)/3)) --force --quality 95 >$D/log$k.txt & done; wait; grep -h "PAGE ERR" $D/log?.txt || true; rm -f $D/log?.txt; [ $(ls $D/frames | wc -l) = $P ]; }
DUCK=.2 python3 pixel/chip.py $D $TOT; python engine/sound.py $D $TOT 2>&1 | grep -E "LUFS|Error"
ffmpeg -v error -y -framerate 30 -i $D/frames/f%05d.jpg -i $D/mix.wav -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset slow -crf 16 -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv" -c:a aac -b:a 192k -t 10 -movflags +faststart $D/teste_10s.mp4; ls -la $D/teste_10s.mp4
