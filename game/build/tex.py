"""Prepara texturas: <origem 1k> <destino>. _c cor, _n normal GL, _r = (AO, rugosidade, 0)"""
import sys,os,glob,json,numpy as np
from PIL import Image
S,D=sys.argv[1:3]; os.makedirs(D,exist_ok=True)
M=dict(floor=dict(tex='damaged_concrete_floor',tint=[1.5,1.5,1.55]),plaster=dict(tex='damaged_plaster',tint=[.92,.92,.92]),green=dict(tex='painted_concrete',tint=[.95,.9,.95]),brick=dict(tex='factory_brick',tint=[.8,.8,.8]),
 concrete=dict(tex='concrete_wall_007'),roof=dict(tex='worn_corrugated_iron',metal=.5,tint=[.8,.75,.7]),steel=dict(tex='rusty_metal_04',metal=.35,tint=[.75,.75,.78]),rust=dict(tex='rusty_metal_04',metal=.2),
 cgreen=dict(tex='green_metal_rust',tint=[1.1,1.1,1]),cblue=dict(tex='blue_metal_plate',tint=[1.2,1.15,1.1]),wood=dict(tex='raw_wooden_floor_01',tint=[.8,.76,.72]),plate=dict(tex='metal_plate',metal=.7),debris=dict(tex='concrete_debris'),
 paint=dict(tex='green_metal_rust',tint=[1.3,.95,.55]),rubber=dict(color=[.025,.025,.027],rough=.85),paper=dict(color=[.62,.58,.5],rough=.95),lamp=dict(color=[1,.8,.5]),sign=dict(tex='sign'),leaf=dict(color=[.21,.12,.045],rough=.9),card=dict(color=[.36,.25,.14],rough=.92),red=dict(color=[.42,.03,.02],rough=.38))
for t in sorted({m['tex'] for m in M.values() if 'tex' in m and m['tex']!='sign'}):
    g=lambda k: Image.open(glob.glob(f'{S}/{t}__{k}.*')[0])
    g('baseColor').convert('RGB').save(f'{D}/{t}_c.webp',quality=88,method=5); g('normalOpenGL').convert('RGB').save(f'{D}/{t}_n.webp',quality=90,method=5)
    r=np.array(g('roughness').convert('L')); Image.fromarray(np.dstack([r*0+255,r,r*0])).save(f'{D}/{t}_r.webp',quality=82,method=5)
json.dump(M,open(D+'/mats.json','w'))

# ---- placas envelhecidas
from PIL import ImageDraw,ImageFont,ImageFilter
F=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',z)
A=Image.new('RGB',(2048,1024)); rng=np.random.default_rng(4)
def cel(i,bg,draw): im=Image.new('RGB',(512,512),bg); draw(ImageDraw.Draw(im)); A.paste(im,(i%4*512,i//4*512))
def txt(d,y,t,z,c): f=F(z); d.multiline_text((256,y),t,font=f,fill=c,anchor='ma',align='center',spacing=6)
def cab(cor,tit,corpo):
    def f(d): d.rounded_rectangle((14,14,498,498),20,outline=(20,20,20),width=6); d.rectangle((20,20,492,170),fill=cor); txt(d,48,tit,84,(240,238,230)); txt(d,205,corpo,54,(20,20,20))
    return f
cel(0,(228,224,210),cab((22,78,150),'AVISO','Uso obrigatório\nde capacete\ne protetor\nauricular'))
def raio(d): d.polygon([(256,30),(490,470),(22,470)],fill=(236,186,20),outline=(15,15,15),width=16); d.polygon([(280,140),(200,320),(252,320),(228,430),(322,275),(266,275)],fill=(15,15,15))
cel(1,(120,116,104),raio); cel(2,(228,224,210),cab((170,24,18),'PERIGO','Prensa em\noperação.\nMantenha\ndistância'))
cel(3,(16,104,58),lambda d:(d.rectangle((16,16,496,496),outline=(235,235,225),width=8),txt(d,150,'SAÍDA',150,(238,238,228))))
def ext(d): d.rectangle((16,16,496,496),outline=(240,235,225),width=10); d.rounded_rectangle((206,150,306,440),34,fill=(240,235,225)); d.rectangle((236,100,276,150),fill=(240,235,225)); d.line((276,112,380,130,390,250),fill=(240,235,225),width=16)
cel(4,(176,22,16),ext); cel(5,(206,196,172),lambda d:txt(d,60,'SETOR\n3',190,(28,60,46))); cel(6,(206,196,172),lambda d:txt(d,100,'CARGA E\nDESCARGA',104,(120,34,20)))
cel(7,(228,224,210),cab((22,78,150),'ATENÇÃO','Ponte rolante.\nNão fique sob\ncarga suspensa'))
a=np.array(A).astype('f4')
def nz(s): return np.array(Image.fromarray((rng.random((s,2*s))*255).astype('u1')).resize((2048,1024),3)).astype('f4')/255
n=nz(8)*.5+nz(32)*.3+nz(128)*.2; w=np.clip((n-.60)*9,0,1)[...,None]; g=(nz(256)*.5+n*.5)[...,None]
a=a*(.55+.5*g); a=a*(1-w)+np.array([88,48,26])*(.5+.8*g)*w; Image.fromarray(a.clip(0,255).astype('u1')).save(D+'/sign_c.webp',quality=90)
Image.fromarray(np.dstack([np.full((1024,2048),v,'u1') for v in(128,128,255)])).resize((64,32)).save(D+'/sign_n.webp'); Image.fromarray(np.dstack([g[...,0]*0+255,150+70*w[...,0]+30*g[...,0],g[...,0]*0]).clip(0,255).astype('u1')).resize((1024,512)).save(D+'/sign_r.webp',quality=80)
