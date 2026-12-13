import json, numpy as np
from PIL import Image
import extract as X   # reuses cut/row/rect; runs extract 1 (fine)
from extract import cut, row, rect
Q='73a81f0c-image.png'; EQ='0fd1267f-image.png'; IN='511e99eb-image.png'; BO='3386b1a5-image.png'
S={}
def C(f,r): return [cut(f,r,'keep')]
# bosses
for nm,w,a,d in [('ent',(260,186,472,240),(262,245,470,300),(260,378,472,434)),('dk',(740,186,957,238),(740,243,957,302),(740,378,957,434)),
                 ('nec',(1222,186,1442,238),(1222,243,1442,307),(1222,378,1442,442)),('spider',(392,576,703,637),(392,642,703,706),(392,782,703,842)),
                 ('golem',(1094,572,1428,632),(1094,637,1428,703),(1094,780,1428,843))]:
    S[nm+'_walk']=row(BO,w,4); S[nm+'_death']=row(BO,d,4,minarea=200)
    at=row(BO,a,4); S[nm+'_atk']=at
for nm,r in {'bosskey':(328,893,442,1002),'core':(512,893,636,1002),'cbone':(698,893,822,1002),'gfang':(895,893,992,1002),'fcrystal':(1072,893,1182,1002),'relic':(1232,893,1342,1002)}.items(): S['r_'+nm]=C(BO,r)
# interior tiles
fl=['wood','parquet','stone','brick','tile','carpet_r','carpet_b','cave','rock','dungeon']
xs=[440,501,562,622,682,742,802,862,922,982]
for n,x in zip(fl,xs): S['f_'+n]=[rect(IN,(x+3,97,x+55,150))]
for n,x in zip(['wood','brick','stone','cave','dungeon'],[1066,1142,1215,1289,1364]): S['w_'+n]=[rect(IN,(x+3,97,x+66,169))]
IR={'st_up':(12,242,79,300),'st_down':(80,241,146,300),'st_up2':(147,241,212,300),'st_down2':(213,240,292,300),
 'door_w':(300,238,360,302),'door_w2':(362,238,421,302),'door_b':(423,238,483,302),'door_j':(485,238,545,302),
 'win1':(565,241,622,302),'win2':(623,241,680,302),'win3':(683,242,740,302),'jail':(761,239,828,312),'jailbars':(830,239,891,312),'chains':(895,239,930,312),
 'walltorch':(956,239,994,304),'torch':(1004,237,1041,322),'candel':(1048,238,1099,322),'lantern':(1109,237,1148,309),'banner':(1158,236,1209,322),'wshield':(1210,244,1260,304),'deer':(1261,236,1335,313),'painting':(1340,239,1427,304),
 'bed_r':(14,385,74,463),'bed_b':(77,385,133,463),'stool':(137,404,177,440),'throne':(178,384,227,447),'chair':(229,391,267,446),'table_s':(270,393,321,443),'table_round':(129,450,199,507),'bench_s':(206,455,266,493),'drawer_s':(273,444,315,494),'table_long':(14,466,124,548),'bench':(122,509,193,548),'drawer':(202,497,252,548),'drawer2':(260,498,322,548),
 'barrels':(346,386,443,440),'crate':(449,385,505,440),'crate2':(506,385,562,440),'sack':(347,442,395,495),'pot':(400,446,444,494),'pot2':(451,447,500,496),'chest_w':(348,503,413,548),'chest_s':(420,503,485,548),'chest_rd':(491,503,557,548),
 'shelf':(584,385,669,471),'shelf2':(675,387,739,466),'books':(582,479,624,530),'lectern':(627,474,681,541),'globe':(685,469,737,541),
 'bar':(762,384,983,486),'dining':(766,489,955,548),'forge':(1012,384,1096,492),'toolrack':(1104,389,1193,438),'anvil':(1100,442,1179,493),'quench':(1140,487,1197,547),'logs':(1012,495,1060,548),'whet':(1068,497,1132,548),
 'pshelf':(1222,384,1318,442),'scales':(1318,384,1362,442),'pshelf2':(1360,384,1437,442),'counter':(1222,444,1437,548),
 'rug_r':(13,603,118,662),'rug_b':(118,603,210,666),'rug_p':(13,666,112,718),'rug_g':(112,668,160,718),'rug_o':(160,668,210,718),
 'bed1':(238,606,305,697),'wardrobe':(310,600,368,677),'mirror':(375,599,432,660),'plant':(434,602,482,660),'nightstand':(322,680,368,718),'flowers':(375,660,432,718),'coatrack':(434,660,482,718),
 'furnace':(503,599,595,705),'cauldron':(603,602,653,672),'spit':(655,602,737,665),'alchemy':(626,665,737,718),
 'spikes':(759,603,815,656),'holes':(818,611,875,656),'saws':(878,606,936,656),'lever':(938,602,991,656),'plate':(759,665,815,714),'gear':(819,662,874,716),'grate':(878,662,936,715),'button':(939,668,991,713),
 'statue':(1012,598,1081,714),'calter':(1081,598,1148,675),'circle':(1147,598,1228,657),'brazier':(1139,660,1177,718),'brazier2':(1182,660,1219,718),
 'chest_gold':(1243,598,1309,665),'chest_red':(1309,602,1372,656),'chest_pur':(1374,602,1440,656),'goldpile':(1240,668,1300,713),'gems':(1300,668,1355,713),'crown':(1355,660,1391,710),'coinsack':(1392,663,1436,712)}
for n,r in IR.items(): S['n_'+n]=C(IN,r)
# equipment grid
sets=['bronze','iron','steel','ranger','mage','knight','shadow','legend']
types=['sword','axe','spear','bow','staff','shield','helmet','armor','gloves','boots','cloak','ring','amulet']
cx=[252,320,383,449,515,584,655,724,790,850,912,970,1025]; cy=[320,383,447,512,576,640,703,766]
for si,s in enumerate(sets):
    for ti,t in enumerate(types):
        S['q_%s_%s'%(s,t)]=C(EQ,(cx[ti]-29,cy[si]-29,cx[ti]+29,cy[si]+29))
for n,r in zip(sets,[(432,85,501,180),(516,85,584,180),(598,85,666,180),(669,85,747,180),(756,85,833,180),(831,85,909,180),(909,85,987,180),(992,85,1085,180)]): S['pd_'+n]=C(EQ,r)
for i,x in enumerate([1105,1165,1225,1285,1345,1405]): S['rar%d'%i]=C(EQ,(x-27,398,x+27,446))
for n,r in {'sk_fire':(428,850,487,907),'sk_ice':(352,913,412,972),'sk_guard':(428,913,488,972),'sk_arcane':(500,913,562,972),'sk_lock':(352,1000,412,1056)}.items(): S[n]=C(EQ,r)
for i,x in enumerate([1103,1163,1222,1282,1342,1402]): S['up%d'%i]=C(EQ,(x-28,278,x+28,325))
for n,x in zip(['iron','silver','gold','mithril','crystal'],[1185,1240,1296,1352,1410]): S['m_'+n]=C(EQ,(x-27,866,x+27,918))
for n,x in zip(['leather','cloth','herb','essence','relicshard'],[1185,1240,1296,1352,1410]): S['m_'+n]=C(EQ,(x-27,955,x+27,1010))
for n,r in {'craft':(1100,690,1150,740),'forgeic':(1140,690,1195,740),'upgrade':(1200,690,1255,740),'enhance':(1262,690,1320,740)}.items(): S['ic_'+n]=C(EQ,r)
# resources
RR={'herb':(118,215,460,265),'mush':(118,268,460,318),'food':(118,322,460,378),'ore':(575,215,915,264),'gem':(575,268,915,318),'cry':(575,320,915,380),
    'wood':(1035,210,1440,252),'hide':(1035,252,1440,295),'bone':(1035,293,1440,336),'oth':(1035,334,1440,378),
    'fang':(100,423,372,463),'claw':(100,463,372,503),'scale':(100,503,372,546),'horn':(100,546,372,587),'fluid':(100,588,372,630),
    'fish':(448,424,712,468),'shell':(458,478,712,532),'sea':(458,556,712,612),'key':(808,418,1058,462),'seal':(808,460,1058,502),'letter':(808,500,1058,545),'book':(808,540,1058,585),'map':(808,585,1058,632),
    'mstone':(1160,423,1442,472),'rfrag':(1160,476,1442,528),'orb':(1160,526,1442,578),'rune':(1160,578,1442,628)}
for n,r in RR.items():
    fr=row(Q,r,minarea=250,skipleft=0)
    fr=[f for f in fr if f.size[0]<90]
    for i,f in enumerate(fr[-6:] if len(fr)>6 else fr): S['g_%s%d'%(n,i)]=[f]
for n,r in {'switch':(15,698,200,768),'break':(205,698,362,792),'pile':(365,698,507,792),'cart':(512,698,692,792),'cont':(698,698,838,792),
            'statues':(858,688,1078,782),'shrines':(1082,688,1268,782),'altars':(1272,688,1442,772),
            'chests1':(683,832,1018,885),'chests2':(683,905,1018,958),'qm':(18,1038,282,1080),'mapic':(288,1038,700,1080),'badge':(704,1038,955,1080),'extra':(968,1018,1442,1082),'obj':(1040,830,1442,980)}.items():
    fr=row(Q,r,minarea=250)
    for i,f in enumerate(fr): S['o_%s%d'%(n,i)]=[f]
for n,r in {'c_bomb':(349,834,391,876),'c_tonic':(349,872,391,914),'c_pick':(349,912,391,952)}.items(): S[n]=C(Q,r)
# pack
import extract3 as X3
import extract4 as X4
import extract5 as X5
import extract6 as X6
S={**X.S,**S,**X3.S,**X4.S,**X5.S,**X6.S}
items=[(n,i,im) for n in S for i,im in enumerate(S[n])]
items.sort(key=lambda t:-t[2].size[1]); W=2048; x=y=rowh=0; place=[]
for n,i,im in items:
    w,h=im.size
    if x+w>W: x=0;y+=rowh+2;rowh=0
    place.append((n,i,im,x,y)); x+=w+2; rowh=max(rowh,h)
atlas=Image.new('RGBA',(W,y+rowh)); fr={}
for n,i,im,x,y in place: atlas.paste(im,(x,y)); fr.setdefault(n,[None]*len(S[n]))[i]=[x,y,im.size[0],im.size[1]]
atlas.save('out/atlas_all.png'); json.dump(fr,open('out/atlas_all.json','w'),separators=(',',':'))
print(atlas.size,len(items))
