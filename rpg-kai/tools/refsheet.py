import json
from PIL import Image,ImageDraw,ImageFont
R='/home/user/rpgmax/'
at=Image.open(R+'atlas.webp').convert('RGBA');F=json.load(open(R+'atlas.json'))
IT=[('n7_tr_pine','1 Pinheiro'),('n7_tr_red','2 Árvore vermelha'),('n7_tr_birch','3 Bétula'),('n7_tr_willow','4 Salgueiro'),('x_deadtree','5 Árvore seca'),('n7_roots','6 Raízes'),
('n7_rock_m3','7 Rocha grande'),('n7_rock_m2','8 Rocha musgosa'),('w7_rk2','9 Pedra e folhas'),('n7_nd_fl_red','10 Flor vermelha'),('x_sacks','11 Pilha de sacos'),('x_pump','12 Bomba d\'água'),
('x_stall_y','13 Barraca amarela'),('x_stall_b','14 Barraca azul'),('x_tent2','15 Tenda'),('x_farch','16 Arco de flores'),('n_quench','17 Tina da forja'),('n_counter','18 Balcão')]
W,H=1536,1024;N=6;CW=W//N;CH=H//3
sh=Image.new('RGBA',(W,H),(59,42,76,255));d=ImageDraw.Draw(sh)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
for i,(n,lab) in enumerate(IT):
    X=i%N*CW;Y=i//N*CH
    d.rounded_rectangle([X+6,Y+6,X+CW-7,Y+CH-7],12,fill=(254,225,181,255),outline=(120,80,50,255),width=3)
    x,y,w,h=F[n][0];im=at.crop((x,y,x+w,y+h));k=min(210/w,250/h);im=im.resize((round(w*k),round(h*k)),Image.NEAREST)
    sh.alpha_composite(im,(X+(CW-im.width)//2,Y+16+(262-im.height)//2))
    tw=d.textlength(lab,font=f);d.text((X+(CW-tw)/2,Y+CH-44),lab,fill=(70,40,30),font=f)
sh.convert('RGB').save('/home/user/Claude/rpg-kai/refinar/itens_cortados.png')
