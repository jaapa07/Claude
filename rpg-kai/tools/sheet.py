import sys,json
from PIL import Image, ImageDraw
a=Image.open('out/atlas2.png'); f=json.load(open('out/atlas2.json'))
pre=tuple(sys.argv[2].split(',')); names=[k for k in f if k.startswith(pre)]
cols=12; cw,ch=100,92
out=Image.new('RGBA',(cols*cw,((len(names)+cols-1)//cols)*ch),(40,110,60,255)); d=ImageDraw.Draw(out)
for n,k in enumerate(names):
  X=(n%cols)*cw; Y=(n//cols)*ch
  for j,(x,y,w,h) in enumerate(f[k][:4]):
    im=a.crop((x,y,x+w,y+h)); s=min(78/w,72/h,1.3)/(1 if len(f[k])==1 else 2); im=im.resize((max(1,int(w*s)),max(1,int(h*s))))
    out.alpha_composite(im,(X+2+(j%2)*45,Y+2+(j//2)*38))
  d.text((X+2,Y+79),k[:16],fill=(255,255,0))
out.convert('RGB').save(sys.argv[1])
