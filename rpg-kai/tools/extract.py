import json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from seg import boxes, U
IT='dcbdf85e-image.png'; HE='218ee8d9-image.png'; MO='c598ba85-image.png'; EN='0bfe4225-image.png'; NP='e0027536-image.png'
imgs={}
def I(f):
    if f not in imgs: imgs[f]=Image.open(U+f).convert('RGBA')
    return imgs[f]
def cut(f,r,trim=True):
    im=I(f).crop(r); a=np.asarray(im).copy()
    rgb=a[...,:3].astype(int); mn=rgb.min(2); mx=rgb.max(2)
    bg=(mn>222)&((mx-mn)<22)
    lab,n=nd.label(bg)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    t=np.isin(lab,list(edge))
    # halo cleanup
    near=nd.binary_dilation(t)&~t&(mn>190)&((mx-mn)<40)
    t|=near
    a[t,3]=0
    if trim=='keep':
        lab2,n2=nd.label(a[...,3]>0,structure=np.ones((3,3)))
        if n2>1:
            sz=nd.sum(np.ones_like(lab2),lab2,range(1,n2+1)); mx_=sz.max()
            drop=[i+1 for i,v in enumerate(sz) if v<0.15*mx_]
            a[np.isin(lab2,drop),3]=0
    out=Image.fromarray(a)
    if trim:
        bb=out.getbbox()
        if bb: out=out.crop(bb)
    return out
def rect(f,r): return I(f).crop(r)
def row(f,r,n=None,minarea=300,skipleft=0):
    bs=[b for b in boxes(f,*r) if b[4]>=minarea and b[0]>=r[0]+skipleft]
    bs=sorted(bs,key=lambda b:b[0])
    if n: bs=bs[:n]
    return [cut(f,(b[0]-1,b[1]-1,b[2]+1,b[3]+1)) for b in bs]
S={}
# hero rows: down,left,right,up
def heroRows(x0,x1):
    ys=[(317,388),(386,455),(453,523),(521,593)]
    return [row(HE,(x0,y0,x1,y1)) for y0,y1 in ys]
idle=heroRows(72,332); walk=heroRows(405,662)
def goggles(im):
    a=np.asarray(im).copy(); h=a.shape[0]; t0=int(h*0.22); top=int(h*0.43)
    sub=a[t0:top]; r,g,b=[sub[...,i].astype(int) for i in range(3)]
    red=(r>110)&(r>g*1.7)&(r>b*1.6)&(sub[...,3]>0)
    sub[red,0]=(r[red]*0.55+20).astype(np.uint8);sub[red,1]=(r[red]*0.36+10).astype(np.uint8);sub[red,2]=(r[red]*0.18+8).astype(np.uint8)
    return Image.fromarray(a)
for d,dn in enumerate(['down','left','right','up']):
    S['hero_idle_'+dn]=[goggles(x) for x in idle[d]]
    S['hero_walk_'+dn]=[goggles(x) for x in walk[d]]
S['hero_hurt']=[goggles(x) for x in row(HE,(820,686,1135,778))]
S['hero_death']=row(HE,(790,812,1135,902))
# monsters (walk/death rows)
for name,wr,dr in [('slime',(222,188,470,234),(222,368,470,414)),('wolf',(695,183,960,237),(695,362,960,417)),
                   ('bat',(1176,185,1442,233),(1176,366,1442,414)),('goblin',(218,573,468,632),(218,783,468,841)),
                   ('skeleton',(686,568,944,632),(686,775,944,842)),('ogre',(1182,568,1442,637),(1166,775,1442,845))]:
    S[name+'_walk']=row(MO,wr,4); S[name+'_death']=row(MO,dr,4,minarea=200)
S['ogre_atk']=row(MO,(1166,630,1312,697),2)
# NPCs (down row)
for name,x0,x1,y0 in [('blacksmith',193,366,352),('merchant',546,716,352),('healer',900,1070,352),('guard',1252,1425,350),
                      ('innkeeper',193,366,620),('oldman',546,716,620),('girl',900,1070,620),('mage',1252,1425,620)]:
    S['npc_'+name]=row(NP,(x0,y0,x1,y0+52),4)
# portraits (rect)
px=[557,705,853,1000,1148,1295]
for nm,x in zip(['blacksmith','merchant','healer','guard','innkeeper','mage'],px): S['por_'+nm]=[rect(NP,(x+3,96,x+133,226))]
hx=[545,693,841,989,1137,1285]
for nm,x in zip(['normal','happy','surprised','determined','hurt','sad'],hx): S['hpor_'+nm]=[rect(HE,(x+3,112,x+134,226))]
# items
def icon(f,r): return [cut(f,r,'keep')]
for nm,r in {'hp':(195,105,252,180),'mp':(268,105,327,180),'antidote':(338,105,397,180),'bread':(405,115,472,175),'meat':(475,110,542,178),
             'herb':(546,108,610,178),'sword':(648,112,708,178),'axe':(706,112,766,178),'bow':(766,112,824,178),'shield':(824,110,880,178),
             'helmet':(882,110,936,178),'boots':(936,112,992,178),'gloves':(993,112,1044,178),'ring':(1043,112,1096,178),
             'coins':(1130,112,1203,175),'gem':(1213,110,1278,172),'key':(1284,110,1348,175),'scroll':(1356,108,1428,175)}.items():
    S['i_'+nm]=icon(IT,r)
for nm,r in {'fang':(372,912,452,1012),'bone':(522,912,628,1008),'coin':(678,912,802,1012),'goo':(855,912,988,1008),'redgem':(1056,912,1146,1012),'keyfrag':(1236,912,1334,1012)}.items():
    S['d_'+nm]=icon(MO,r)
for nm,r in {'slash':(148,282,530,357),'fire':(148,358,530,432),'ice':(148,433,530,508),'heal':(668,282,1032,358),'bolt':(668,358,1032,432),'smoke':(668,433,1032,508)}.items():
    S['fx_'+nm]=row(IT,r,4,minarea=30)
for nm,r in {'quest':(70,900,160,1002),'shop':(225,900,315,1002),'talk':(370,900,470,1002),'alert':(520,900,610,1002),'inn':(665,895,780,1000),'journal':(825,900,915,1002)}.items():
    S['ic_'+nm]=icon(NP,r)
# environment
E={'tree':(20,512,128,612),'tree_o':(126,512,212,612),'tree_p':(210,512,298,612),'bush':(22,638,85,690),'bush_f':(88,638,150,690),'bush_r':(152,638,222,690),'bush2':(225,638,292,690),
   'rock':(308,525,345,560),'rock2':(345,515,410,565),'stump':(308,628,348,668),'log':(350,628,412,668),
   'fence':(445,515,545,565),'hedge':(770,515,880,565),'sign':(455,588,515,632),'board':(520,575,582,632),
   'crate':(592,598,635,650),'crate2':(638,598,685,650),'barrel':(690,598,735,650),'barrel2':(735,598,780,650),'sack':(782,598,830,650),'sack2':(830,598,880,650),
   'cart':(515,688,580,765),'lamp':(728,690,765,768),'lamp2':(765,690,815,768),'well':(902,520,995,622),'bridge':(912,625,1088,695),
   'chest':(1140,522,1235,590),'chest_r':(1240,522,1330,590),'chest_b':(1332,522,1432,590),'portal':(1135,628,1230,758),'campfire':(1235,640,1325,728),'shrine':(1325,628,1432,758),
   'roof_r':(20,280,130,365),'roof_b':(130,280,250,365),'roof_o':(248,280,370,365),'roof_p':(20,365,130,445),'roof_g':(248,365,370,445),
   'door':(888,292,950,362),'door2':(955,292,1050,362),'window':(662,292,735,362),'window2':(660,365,730,445),
   'flower_y':(22,722,55,760),'flower_w':(58,722,92,760),'flower_p':(95,722,128,760),'flower_l':(132,722,165,760),'mushroom':(258,722,295,760),
   'chimney':(1140,290,1185,370)}
for nm,r in E.items(): S['e_'+nm]=icon(EN,r)
for nm,r in {'grass':(447,118,523,178),'flowers':(537,118,613,178),'dirt':(632,118,706,178),'dirt2':(722,118,798,178),'sand':(817,118,893,178),'water':(907,118,983,178),'stone':(1002,118,1078,178)}.items():
    S['t_'+nm]=[rect(EN,(r[0]+3,r[1]+3,r[2]-4,r[3]-5))]
S['t_wall']=[rect(EN,(392,302,440,352))]; S['t_wallstone']=[rect(EN,(565,302,632,352))]
# hero art
art=I('879248fd-image.png').copy(); dr=ImageDraw.Draw(art)
dr.ellipse((770,778,846,852),fill=(146,84,42,255),outline=(55,28,14,255),width=5)
dr.rounded_rectangle((798,800,820,826),4,fill=(214,160,58,255),outline=(90,55,20,255),width=3)
a=np.asarray(art).copy(); rgb=a[...,:3].astype(int); mn=rgb.min(2); mx=rgb.max(2)
bg=(mn>225)&((mx-mn)<10); lab,n=nd.label(bg)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
t=np.isin(lab,list(edge)); t|=nd.binary_dilation(t)&(mn>205)&((mx-mn)<20); a[t,3]=0
art=Image.fromarray(a); art=art.crop(art.getbbox()); art.thumbnail((560,700),Image.LANCZOS); art.save('out/hero_art.png')
face=Image.fromarray(a).crop((250,0,900,560)); face.thumbnail((256,256),Image.LANCZOS); face.save('out/hero_face.png')
# pack
names=list(S); frames={}; x=y=rowh=0; W=2048; place=[]
items=[(n,i,im) for n in names for i,im in enumerate(S[n])]
items.sort(key=lambda t:-t[2].size[1])
for n,i,im in items:
    w,h=im.size
    if x+w>W: x=0;y+=rowh+2;rowh=0
    place.append((n,i,im,x,y)); x+=w+2; rowh=max(rowh,h)
H=y+rowh; atlas=Image.new('RGBA',(W,H))
for n,i,im,x,y in place:
    atlas.paste(im,(x,y)); frames.setdefault(n,[None]*len(S[n]))[i]=[x,y,im.size[0],im.size[1]]
atlas.save('out/atlas.png',optimize=True); json.dump(frames,open('out/atlas.json','w'),separators=(',',':'))
print(W,H,len(items)); print({k:len(v) for k,v in frames.items() if len(v)!=4 and not k.startswith(('i_','e_','t_','d_','por','hpor','ic_'))})
