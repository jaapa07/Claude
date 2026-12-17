# sheet.sh EP N : N stills spread over the episode -> EP/sheet.jpg
EP=$1; N=${2:-35}
T=$(python3 -c "
import json,re,numpy as np;T=json.loads(re.sub(r'^\s*window\.TIMING\s*=\s*|;\s*$','',open('heroi/$EP/timing.js').read().strip()))
e=T['lines'][-1]['end']; print(','.join(f'{x:.2f}' for x in np.linspace(0.4,e+3,$N)))")
rm -rf heroi/$EP/stills; node engine/render.js heroi/$EP/film.html heroi/$EP/stills --at $T 2>&1 | grep -v "^caption" | tail -1
python3 -c "
from PIL import Image; import glob
fs=sorted(glob.glob('heroi/$EP/stills/at_*.jpg'),key=lambda f:float(f.split('at_')[1][:-4])); W=216;H=384
im=Image.new('RGB',(W*7,H*((len(fs)+6)//7)))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((W,H)),((i%7)*W,(i//7)*H))
im.save('heroi/$EP/sheet.jpg',quality=82)"
