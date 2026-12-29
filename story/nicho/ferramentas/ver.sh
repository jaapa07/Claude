# ver.sh id tempos [colunas] [largura] : folha de quadros de um piloto
cd "$(dirname "$0")/../.."; S=${S:?pasta de rascunho com fw/bin/python}; D=$S/st_$1; rm -rf -- "${D:?}"; node engine/render.js nicho/$1.html $D --at $2 --quality 92 | grep -v CAPTION
python3 - $D ${3:-5} ${4:-380} <<'P'
import sys,glob
from PIL import Image
d,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);h=w*16//9;fs=sorted(glob.glob(d+'/at_*.jpg'),key=lambda f:float(f.split('at_')[1][:-4]))
im=Image.new('RGB',(n*w,(len(fs)+n-1)//n*h))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h),Image.LANCZOS),(i%n*w,i//n*h))
im.save(d+'.jpg',quality=88);print(d+'.jpg',im.size)
P
