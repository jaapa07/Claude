# Chapter 3 sheets: heroine companion, new monsters, village buildings, VFX
import numpy as np
from PIL import Image
from extract import cut, rect, I
A='3483f0dd-image.png'; B='84f34e00-image.png'
S={}
def C(f,r): return [cut(f,r,'keep')]
# heroine (Lia): 3 rows x 5
cols=[(660,712),(714,767),(769,822),(824,877),(879,932)]; rows=[(36,99),(99,157),(157,216)]
S['lia_walk']=[cut(A,(c0,r0,c1,r1),'keep') for (r0,r1) in rows[:1] for (c0,c1) in cols]
S['lia_walk2']=[cut(A,(c0,r0,c1,r1),'keep') for (r0,r1) in rows[1:2] for (c0,c1) in cols]
S['lia_por']=C(A,(186,6,345,216))
# monsters (single frames)
MON={'boar':(835,260,912,316),'wolf2':(913,260,980,311),'bee':(1232,251,1287,302),'mush':(779,260,835,314),'plant':(676,316,744,382),
 'rgolem':(750,316,838,379),'fspirit':(843,319,918,383),'giant':(925,306,1045,386),'cgolem':(1062,302,1161,383),'rogue':(1187,299,1283,379),'dragon':(1290,198,1536,385)}
for n,r in MON.items(): S[n+'_walk']=C(A,r)
# buildings
BL={'townhall':(0,383,258,558),'fountain':(258,383,352,558),'church':(352,383,447,558),'house_o':(447,383,605,558),'house_b':(605,383,773,558),
 'tavern':(775,383,920,558),'smithy':(922,383,1095,558),'market':(1095,383,1245,558),'windmill':(1240,383,1353,558),'tower':(1355,383,1536,558)}
for n,r in BL.items(): S['b_'+n]=C(A,r)
PR={'tent':(901,571,1000,658),'banner2':(859,572,908,646),'cry_b':(778,653,839,720),'cry_p':(845,648,921,720),'lamp2':(670,565,707,649)}
for n,r in PR.items(): S['p_'+n]=C(A,r)
S['cave']=[cut(A,(392,640,516,716),'keep')]
S['sk_bolt']=[rect(A,(414,922,454,962))]; S['sk_heal']=[rect(A,(514,922,554,962))]
# VFX from dark sheet: luminance key
def lum(r,bg=(22,28,40)):
    a=np.asarray(I(B).crop(r).convert('RGB')).astype(float)
    d=np.clip(a-np.array(bg),0,255); al=np.clip(d.max(2)*1.6,0,255)
    rgb=np.clip(a*255/np.maximum(al[...,None],1),0,255)
    out=np.dstack([rgb,al]).astype(np.uint8); im=Image.fromarray(out,'RGBA'); bb=Image.fromarray((al>30).astype(np.uint8)*255).getbbox()
    return im.crop(bb) if bb else im
VF={'bolt':(1328,622,1396,684),'burst':(1398,618,1462,682),'circ_f':(1165,690,1250,750),'circ_p':(1262,690,1350,750),'pillar':(1222,752,1290,812),'tornado':(1268,752,1338,812),'icespk':(1432,688,1498,748)}
for n,r in VF.items(): S['v_'+n]=[lum(r)]
def holes(im,minsz=25):
    from scipy import ndimage as nd
    a=np.asarray(im).copy();rgb=a[...,:3].astype(int);mn=rgb.min(2);mx=rgb.max(2)
    w=(mn>215)&((mx-mn)<25)&(a[...,3]>0);lab,n=nd.label(w)
    for i in range(1,n+1):
        m=lab==i
        if m.sum()>=minsz: a[nd.binary_dilation(m)&(mn>180),3]=0
    return Image.fromarray(a)
S['dragon_walk']=[holes(S['dragon_walk'][0])]
rc=[(365,419),(419,473),(473,527),(526,580),(579,633)]
S['ren_walk']=[cut(A,(c0,36,c1,99),'keep') for (c0,c1) in rc]
S['ren_walk2']=[cut(A,(c0,99,c1,157),'keep') for (c0,c1) in rc]
S['ren_por']=C(A,(2,2,192,216))
S['npc_fisher']=C(A,(139,324,191,383)); S['npc_cook']=C(A,(199,261,241,323)); S['npc_captain']=C(A,(458,257,503,320)); S['npc_king']=C(A,(401,257,452,321))
