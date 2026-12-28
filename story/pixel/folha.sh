# folha.sh N saida.jpg : um quadro por fala (a 75%) + pausas, lado a lado
cd /home/user/Claude/story; e=heroi/pix$1; O=$(dirname $2)/st_pix; rm -rf /tmp/claude-0/s/148882327810/scratchpad/st_pix
AT=$(python3 -c "
import json,re;T=json.loads(re.sub(r'^\s*window\.TIMING\s*=\s*|;\s*$','',open('$e/timing.js').read().strip()))['lines'];L=json.load(open('$e/lines.json'))['lines'];t=[]
for a,b in zip(T,L):
    t+=[a['start']+(a['end']-a['start'])*k for k in ((.35,.9) if a['end']-a['start']>2.2 else (.7,))]
    if b.get('pause',0)>=.9: t+=[a['end']+.6]+([a['end']+1.7] if b['pause']>1.7 else [])
t+=[T[-1]['end']+2.3]; print(','.join(f'{x:.2f}' for x in t))")
node engine/render.js $e/film.html $O --at $AT | tail -3
python3 -c "
from PIL import Image;import glob
fs=sorted(glob.glob('$O/at_*.jpg'),key=lambda f:float(f.split('at_')[1][:-4]));W,H=216,384;n=9
im=Image.new('RGB',(W*n,H*((len(fs)+n-1)//n)))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((W,H),Image.BOX),(i%n*W,i//n*H))
im.save('$2',quality=88);print(len(fs),im.size)"
