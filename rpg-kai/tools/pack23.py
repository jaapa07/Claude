# Pack 23: monstros/chefes do Pântano, Picos, Cidadela e Vazio; ícones Astral/Abissal/Eterno; cenário dos mundos; retratos.
# Uso: python3 tools/pack23.py <pasta_das_folhas>   (na raiz do repositório). Tudo vai para o atlas2.
import sys,json,glob
import numpy as np
from PIL import Image
sys.path.insert(0,'tools')
from extract22 import grid_auto,band_items2
U=sys.argv[1].rstrip('/')+'/';SC=1.5
src=lambda h:glob.glob(U+h+'*')[0]
F=json.load(open('atlas.json'));F2=json.load(open('atlas2.json'));A2=Image.open('atlas2.webp').convert('RGBA')
def oldh(k,s):return max(f[3] for f in F[k])*s
def rs(im,k):return im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS if k<1 else Image.NEAREST)
def fit(im,m):k=m/max(im.size);return rs(im,k)
def charh(fr):bb=[im.getbbox() for im in fr];return max(b[3] for b in bb if b)-min(b[1] for b in bb if b)
new={};AN={};S={}
def fill(row,N):
  d=dict(row);out=[]
  for k in range(N):
    if k in d:out.append(d[k])
    else:
      p=out[-1].copy() if out else list(d.values())[0].copy();a=np.asarray(p).copy();a[...,3]=a[...,3]//2;out.append(Image.fromarray(a))
  return out
def enemy(nm,fr,groups,base,s):
  cx=fr[0].width/2;H=fr[0].height;walk=fr[:4];tgt=oldh(base+'_walk',s);k=min(tgt*SC/charh(walk),1.0)
  for g,(i0,i1) in groups.items():
    out=[];an=[]
    for im in fr[i0:i1]:
      b=im.getbbox() or (0,0,1,1);out.append(rs(im.crop(b),k));an.append([round((cx-b[0])/(b[2]-b[0]),3),round((H-b[3])*k)])
    new[f'{nm}_{g}']=out;AN[f'{nm}_{g}']=an
  S[nm]=round(tgt/(charh(walk)*k),3)
G12={'walk':(0,4),'atk':(4,8),'death':(8,12)};G16={'walk':(0,4),'atk':(4,8),'sp':(8,12),'death':(12,16)}
SHEETS=[('c6e4073f',12,dict(xmin=145),[('vshade','bat',.66),('vknight','skeleton',.86),('vrogue','rogue',.66),('vcaster','nec',.85),('vgolem','rgolem',.78)]),
 ('dff43e34',12,dict(xmin=145),[('bogslime','slime',.72),('bogling','goblin',.84),('mistwolf','wolf',.8),('swamplant','plant',.68),('bogmush','mush',.66),
   ('snowwolf','wolf',.82),('igolem','rgolem',.74),('ispirit','fspirit',.62),('frostgiant','giant',.76)]),
 ('83728b30',12,dict(xmin=232,y1=650),[('eskel','skeleton',.84),('cultist','rogue',.66),('shade','bat',.64),('ecaster','nec',.85)]),
 ('83728b30',16,dict(xmin=242,y0=655,minh=30),[('rainha','spider',1.4),('entpodre','ent',1.6),('alfa','wolf',1.7)]),
 ('df64cb40',16,dict(xmin=285,minh=30),[('gelgig','giant',1.55),('sentA','rgolem',1.15),('gglacial','cgolem',1.3),('arauto','dk',1.5),('vesper','nec',1.45),('ecav','dk',1.55),('eclipse','dragon',1)])]
for h,N,kw,L in SHEETS:
  R=grid_auto(src(h),N,**kw);assert len(R)==len(L),(h,len(R))
  for (nm,b,s),row in zip(L,R):enemy(nm,fill(row,N),G12 if N==12 else G16,b,s)
# ---- ícones de itens
T13=['sword','axe','spear','bow','staff','shield','helmet','armor','gloves','boots','cloak','ring','amulet']
r=band_items2(src('e279afc3'),240,432)+band_items2(src('e279afc3'),595,778);assert len(r)==14,len(r)
for t,im in zip(T13,r):new['q_astral_'+t]=[fit(im,48)]
new['g_star']=[fit(r[13],48)]
r=[]
for y0,y1 in[(10,206),(285,452),(540,728),(800,992)]:r+=band_items2(src('d26a51e4'),y0,y1,xgap=5)
assert len(r)==26,len(r)
for i,t in enumerate(T13):new['q_abismo_'+t]=[fit(r[i],48)];new['q_eterno_'+t]=[fit(r[13+i],48)]
# ---- retratos de busto
r=band_items2(src('cda0419a'),395,612,xgap=1);big=Image.new('RGBA',(sum(i.width for i in r),max(i.height for i in r)));xx=0
for im in r:big.paste(im,(xx,big.height-im.height));xx+=im.width
w=big.width/7;r=[big.crop((int(i*w),0,int((i+1)*w),big.height)) for i in range(7)];r=[im.crop(im.getbbox()) for im in r]
for k,im in zip(['nima','rurik','joana','ezio','hilda','corvo','tomas'],r):new['bust_'+k]=[fit(im,104)]
# ---- cenário
SC_=src('ad09071b');B=[band_items2(SC_,y0,y1,xmin=150) for y0,y1 in[(10,104),(140,312),(380,473),(535,662),(662,832)]]
bh=band_items2(SC_,890,1032,xmin=150,xgap=3)
if len(bh)!=9:
  out=[]
  for im in bh:
    n=round(im.width/(bh[0].width or 1))
    if n>1 and im.width>200:
      w=im.width/n;out+=[im.crop((int(i*w),0,int((i+1)*w),im.height)) for i in range(n)]
    else:out.append(im)
  bh=out
assert [len(b) for b in B]==[5,6,5,8,13] and len(bh)==9,([len(b) for b in B],len(bh))
def tile(im,m=64,ins=5):w,h=im.size;return im.crop((ins,ins,w-ins,h-ins)).resize((m,m),Image.LANCZOS)
for n,im in zip(['inv_grass1','inv_grass2','inv_dirt','inv_water1','inv_water2'],B[0]):new['t23_'+n]=[tile(im)]
for n,im in zip(['star_g1','star_g2','star_sand','star_water1','star_water2'],B[2]):new['t23_'+n]=[tile(im)]
new['t23_void_floor']=[tile(B[4][0])];new['t23_void_carpet']=[tile(B[4][1],ins=3)];new['w_void']=[B[4][2].resize((64,72),Image.LANCZOS)]
for n,im,m in zip(['inv_tree_a','inv_tree_b','inv_tree_c','inv_rock','inv_mush','inv_stump'],B[1],[120,120,120,52,52,56]):new[n]=[fit(im,m)]
for n,im,m in zip(['star_cry_a','star_cry_b','star_tree','star_rock'],B[3][:4],[80,80,120,70]):new[n]=[fit(im,m)]
new['altar_star']=[fit(im,96) for im in B[3][4:8]]
new['void_pillar']=[fit(B[4][3],96)];new['void_brazier']=[fit(im,72) for im in B[4][4:8]];new['void_torch']=[fit(im,60) for im in B[4][8:12]];new['void_throne']=[fit(B[4][12],132)]
new['bh_open']=[fit(im,128) for im in bh[:8]];new['bh_crack']=[fit(bh[8],64)]
# ---- empacota embaixo do atlas2 (prateleiras)
H0=A2.height+2;x=0;y=H0;rh=0;P=[]
for k,fr in sorted(new.items(),key=lambda kv:-max(i.height for i in kv[1])):
  F2[k]=[]
  for j,im in enumerate(fr):
    if x+im.width>2048:x=0;y+=rh+2;rh=0
    P.append((im,x,y));F2[k].append([x,y,im.width,im.height]+(AN[k][j] if k in AN else [.5,0])+[2]);x+=im.width+2;rh=max(rh,im.height)
Hn=y+rh+2;assert Hn<=8192,Hn
B2=Image.new('RGBA',(2048,Hn),(0,0,0,0));B2.paste(A2,(0,0))
for im,x,y in P:B2.paste(im,(x,y))
for g in['walk','atk','sp','death']:F2['sentB_'+g]=F2['sentA_'+g]
B2.save('atlas2.webp',quality=95,method=6,alpha_quality=100);json.dump(F2,open('atlas2.json','w'),separators=(',',':'))
json.dump(S,open('tools/pack23_scale.json','w'))
print('atlas2',B2.size,len(new),S)
