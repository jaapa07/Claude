# Gera levels/alvorada.json. O mapa é texto: cada caractere é uma célula de 48 px.
# Terreno: '#' rocha (bloqueia), '.' neve, ',' relva, '=' caminho, 'i' gelo, '~' água (só Aqua), 'X' abismo (salto/planar).
# Objetos (chão de neve): P início, N Iara, I dica, S estátua (checkpoint), T pinheiro nevado, t pinheiro, R rocha,
# H casa, L lanterna, K baú, c caçador, s atirador, h escudeiro, B guardião, A/F/V selo do herói, D porta de gelo.
import json,random,os
random.seed(7)
W,H=64,62
g=[['#']*W for _ in range(H)]
def rect(x0,y0,x1,y1,ch):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):g[y][x]=ch
def ell(cx,cy,rx,ry,ch):
    for y in range(H):
        for x in range(W):
            if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1:g[y][x]=ch
def put(x,y,ch):g[y][x]=ch
# Aldeia (sul)
ell(32,53,22,7.5,'.');ell(24,55,7,3,',');ell(41,53,6,2.5,',')
# Bosque
rect(22,42,42,48,'.');ell(32,45,12,4.5,'.')
# Rio (Aqua)
rect(5,34,58,41,'.');rect(5,36,58,39,'~');ell(52,37,2.2,1.4,'.')
# Margem norte e campo
rect(10,25,54,35,'.')
# Abismos: curto no meio (Faísca), longo a leste (Vento)
rect(7,22,44,24,'X');rect(46,19,57,25,'X')
# Platô secreto (só planando)
rect(47,13,57,18,'.');rect(45,12,46,25,'#')
# Pátio dos ecos
rect(12,13,44,21,'.');ell(22,16,3,2,'i');ell(35,19,3,1.5,'i')
# Porta de gelo e antessala
rect(18,12,44,12,'#');rect(27,12,31,12,'D');rect(18,8,38,11,'.')
# Arena do guardião
ell(32,4,15,3.6,'.');rect(29,7,35,8,'.')
# Caminho
for y in range(26,61):
    for x in (31,32):
        if g[y][x]=='.':g[y][x]='='
for y in range(42,49):
    for x in (31,32):g[y][x]='='
for y in range(13,22):
    for x in (29,30):
        if g[y][x] in '.i':g[y][x]='='
# Objetos
obj={'P':[(32,57)],'N':[(27,55)],'S':[(36,56),(33,30),(28,10)],'H':[(20,51),(26,50),(40,50),(45,54),(18,56)],'L':[(29,52),(35,52),(29,46),(34,46)],
     'c':[(27,44),(37,43),(19,29),(46,31),(22,15)],'s':[(40,28),(26,27),(38,14)],'h':[(30,17)],'B':[(32,3)],
     'K':[(52,37),(52,15)],'A':[(15,17)],'F':[(41,17)]}
hints={'35,47':'Inimigos! Ataque mirando: Espaço ou clique (no celular, botão ⚔). Três golpes seguidos soltam o finalizador; segure para o golpe carregado.',
       '28,42':'O rio é fundo. Só a Aqua anda sobre a água: troque para ela (1, ou toque no retrato).',
       '24,26':'Abismo curto: Faísca salta com E (botão ✦ Habilidade) na direção em que você mira.',
       '50,27':'O abismo a leste é longo demais para saltar. Vento plana bem mais longe…',
       '26,20':'Porta de gelo: os dois selos precisam estar ocupados. Pise no selo azul com Aqua e troque de herói em cima dele: ela fica como eco. Depois leve Faísca ao selo vermelho.'}
for k,v in obj.items():
    for x,y in v:put(x,y,k)
for key in hints:
    x,y=map(int,key.split(','));put(x,y,'I')
# Vegetação nas bordas
for y in range(1,H-1):
    for x in range(1,W-1):
        if g[y][x] in '.,' and any(g[y+dy][x+dx]=='#' for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))) and random.random()<.33:
            g[y][x]=random.choice('TTTtR')
rows=[''.join(r) for r in g]
data={'name':'Alvorada','realm':0,'cell':48,
      'npc':{'name':'Iara','lines':['Iara: Que bom que vocês acordaram! A neve cobriu tudo e o Lobo da Geada tomou o santuário ao norte.',
              'Iara: Cada um de vocês tem um dom. Aqua anda sobre a água, Faísca salta abismos e Vento plana com o vento.',
              'Iara: Toquem nas estátuas pelo caminho: elas curam e guardam o seu progresso. Boa sorte!']},
      'hints':hints,'map':rows}
os.makedirs('levels',exist_ok=True)
json.dump(data,open('levels/alvorada.json','w'),ensure_ascii=False,indent=1)
print('\n'.join(rows))
