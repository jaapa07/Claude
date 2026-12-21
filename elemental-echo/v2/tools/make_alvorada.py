# Gera levels/alvorada.json. O mapa é texto: cada caractere é uma célula de 48 px (legenda completa no LEIA-ME.md).
# Dá para editar o mapa direto no JSON; este script só ajuda a desenhar curvas e a refazer tudo do zero.
import json, random, os, math
random.seed(12)
W, H = 72, 78
g = [['#'] * W for _ in range(H)]
def put(x, y, ch): g[y][x] = ch
def wob(a, s): return math.sin(a * 3 + s) * .07 + math.sin(a * 5 + s * 2.3) * .05
def ell(cx, cy, rx, ry, ch, only=None, s=0):
    """Mancha oval de borda irregular."""
    for y in range(max(1, int(cy - ry * 1.3)), min(H - 1, int(cy + ry * 1.3) + 1)):
        for x in range(max(1, int(cx - rx * 1.3)), min(W - 1, int(cx + rx * 1.3) + 1)):
            a = math.atan2((y - cy) / ry, (x - cx) / rx)
            if math.hypot((x - cx) / rx, (y - cy) / ry) <= 1 + wob(a, s + cx) and (only is None or g[y][x] in only): g[y][x] = ch
def path(pts, w=1, ch='=', only='.,i'):
    """Trilha curva (Catmull-Rom) passando pelos pontos."""
    p = [pts[0]] + pts + [pts[-1]]
    for k in range(1, len(p) - 2):
        for i in range(60):
            t = i / 60; q = [0.5 * (2 * p[k][j] + (p[k + 1][j] - p[k - 1][j]) * t + (2 * p[k - 1][j] - 5 * p[k][j] + 4 * p[k + 1][j] - p[k + 2][j]) * t * t + (3 * p[k][j] - p[k - 1][j] - 3 * p[k + 1][j] + p[k + 2][j]) * t ** 3) for j in (0, 1)]
            for dx in range(w):
                for dy in range(w):
                    x, y = int(q[0]) + dx, int(q[1]) + dy
                    if 0 < x < W - 1 and 0 < y < H - 1 and (only is None or g[y][x] in only): g[y][x] = ch
# --- Aldeia: praça redonda com fonte e três alas
ell(34, 67, 24, 8.2, '.'); ell(16, 66, 9, 6, '.', s=2); ell(55, 66, 9, 6, '.', s=4)
ell(18, 67, 7.5, 4, ','); ell(52, 68, 8, 4, ',', s=1); ell(35, 73, 9, 2.6, ',', s=3)
ell(34.5, 66, 6.5, 3.6, '=')
# --- Bosque com clareira, lago congelado a oeste e acampamento a leste
ell(34, 54, 13, 6, '.'); ell(17, 54, 9, 4.6, '.', s=1); ell(53, 54, 9, 4.8, '.', s=2); path([(20, 54), (48, 54)], 3, '.', None); path([(34, 48), (34, 62)], 5, '.', None)
ell(16, 54, 5.4, 2.8, 'i'); ell(53, 53, 5.5, 3, ','); ell(37, 57, 4, 1.8, ',')
# --- Rio sinuoso (Aqua) com ilhota
for x in range(2, W - 2):
    c = 44.6 + math.sin(x * .16) * 1.5 + math.sin(x * .07 + 1) * 1.1
    for y in range(int(c - 5), int(c + 6)): put(x, y, '.')
    for y in range(round(c - 2.1), round(c + 2.2)): put(x, y, '~')
ell(57, 45, 5.5, 3.4, '~'); ell(57, 45, 2.6, 1.6, '.', s=1)
# --- Campo das ruínas
ell(30, 34.5, 22, 6, '.'); ell(54, 35, 10, 5.4, '.', s=2); ell(19, 35, 5.5, 3, ',', s=3); ell(45, 33, 5, 2.4, ',', s=1); ell(31, 32, 3.6, 1.6, 'i')
# --- Abismos: curto no meio (Faísca), longo a leste (Vento)
for x in range(6, 50):
    c = 26.4 + math.sin(x * .23) * .9
    for y in range(round(c) - 5, round(c) + 7):
        if g[y][x] == '#': put(x, y, '.')
    for y in range(round(c) - 1, round(c) + 2): put(x, y, 'X')
for y in range(12, 33):
    for x in range(50, 53): put(x, y, '#')
for y in range(23, 30):
    for x in range(53, 66): put(x, y, 'X')
for x in range(53, 66): put(x, 22, '.')
for x in range(53, 66):
    for y in (30, 31): put(x, y, '.')
ell(59, 17, 6.6, 5, '.'); path([(54, 21), (65, 21)], 1, '.', None); ell(59, 16, 4.5, 3, ',')
# --- Pátio dos ecos: salão de pedra em ruínas
for y in range(15, 24):
    for x in range(8, 49):
        if g[y][x] == '#': put(x, y, '.')
ell(28, 19, 6.5, 3.2, '='); ell(17, 21, 3.6, 1.8, 'i'); ell(40, 21, 3.4, 1.7, 'i', s=1)
# --- Porta de gelo, antessala e arena do guardião
for x in range(8, 49):
    for y in (13, 14): put(x, y, '#')
for x in range(26, 31): put(x, 13, 'D'); put(x, 14, '=')
for y in range(11, 13):
    for x in range(20, 37): put(x, y, '.')
ell(28.5, 11, 9.5, 2.2, '.', '#'); ell(31, 5.6, 17, 4.4, '.'); ell(31, 5.4, 10, 2.7, 'i'); ell(31, 5.4, 7, 1.7, '.', s=2)
# --- Trilhas
path([(34, 75), (34, 70), (34, 62), (33, 57), (31, 53), (34, 49), (34, 46)], 2)
path([(34, 66), (24, 65), (13, 66)], 2); path([(36, 66), (46, 66), (57, 66)], 2); path([(33, 54), (42, 54), (50, 54)], 1)
path([(34, 41), (34, 38), (30, 34), (24, 31), (24, 28)], 2); path([(33, 36), (44, 36), (57, 32), (58, 30)], 1)
path([(24, 24), (25, 21), (28, 19)], 2); path([(28, 20), (28, 15)], 2); path([(28, 13), (28, 11), (30, 9)], 2)
path([(22, 19), (12, 19)], 1); path([(34, 19), (44, 19)], 1)
# --- Objetos
obj = {'P': [(34, 71)], 'N': [(30, 70)], 'S': [(38, 69), (38, 38), (33, 11)],
       'H': [(25, 62), (43, 62), (14, 63), (55, 63), (21, 71), (49, 71)], 'Q': [(34, 66)],
       'L': [(31, 63), (39, 62), (29, 68), (40, 66), (31, 58), (37, 51), (20, 66), (50, 65)],
       'w': [(18, 68)], 'm': [(46, 69)], 'g': [(41, 70)], 'q': [(28, 60)], 'x': [(48, 63), (58, 66), (56, 51)], 'n': [(31, 67), (24, 67)],
       'W': [(61, 65)], 'O': [(10, 66)], 'y': [(27, 72), (47, 57)], 'f': [(52, 54), (57, 34)], 'j': [(50, 53), (25, 55), (54, 56), (14, 36)],
       'b': [(12, 69), (16, 69), (56, 69), (60, 68), (23, 58)], 'u': [(40, 49)], 'p': [(34, 46), (34, 40)],
       'U': [(22, 17), (34, 17), (22, 22), (34, 22), (24, 36), (12, 33)], 'v': [(38, 16), (18, 16), (28, 37), (46, 38), (45, 23)], 'r': [(17, 33), (42, 31), (59, 19)],
       'e': [(10, 52), (22, 57), (11, 20), (46, 20), (17, 5), (45, 6), (20, 3), (42, 3), (55, 15), (63, 16)], 'z': [(23, 51), (41, 59), (14, 38), (48, 31), (10, 16), (40, 23)],
       'c': [(29, 55), (40, 53), (20, 35), (49, 35), (18, 20)], 's': [(47, 50), (27, 31), (41, 18)], 'h': [(28, 18)], 'B': [(31, 4)],
       'K': [(57, 45), (59, 15), (13, 53)], 'A': [(11, 18)], 'F': [(45, 18)]}
hints = {'37,60': 'Inimigos! Ataque mirando: Espaço ou clique (no celular, o botão da espada). Três golpes seguidos soltam o finalizador; segure para o golpe carregado.',
         '30,48': 'A ponte caiu e o rio é fundo. Só a Aqua anda sobre a água: troque para ela (1, ou toque no retrato).',
         '21,30': 'Abismo curto: Faísca salta com E (no celular, o botão da estrela) na direção em que você mira.',
         '55,31': 'O abismo a leste é longo demais para saltar. Vento plana bem mais longe…',
         '24,21': 'Porta de gelo: os dois selos precisam estar ocupados. Pise no selo azul com Aqua e troque de herói em cima dele: ela fica como eco. Depois leve Faísca ao selo vermelho.'}
def ok(x, y): return 0 < x < W - 1 and 0 < y < H - 1
for k, v in obj.items():
    for x, y in v:
        if g[y][x] in '#~X' : print('AVISO: objeto', k, (x, y), 'em', g[y][x])
        put(x, y, k)
for key in hints:
    x, y = map(int, key.split(','))
    if g[y][x] != '.': print('AVISO: dica', key, 'em', g[y][x])
    put(x, y, 'I')
# --- Vegetação: mata nas bordas, detalhes soltos no campo (nunca em cima de trilhas nem perto de objetos)
solid = {(x, y) for v in obj.values() for x, y in v} | {tuple(map(int, k.split(','))) for k in hints}
def near(x, y, r): return any(abs(x - a) <= r and abs(y - b) <= r for a, b in solid)
base = [r[:] for r in g]
for y in range(1, H - 1):
    for x in range(1, W - 1):
        if base[y][x] not in '.,': continue
        nb = [base[y + dy][x + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1)]
        if '#' in nb and '=' not in nb and not near(x, y, 1 if y > 14 else 2) and random.random() < (.42 if y > 14 else .22):
            put(x, y, random.choice('TTTTttR'))
        elif not near(x, y, 1) and random.random() < .055: put(x, y, random.choice('oook' if base[y][x] == '.' else 'dddo'))
rows = [''.join(r) for r in g]
data = {'name': 'Alvorada', 'realm': 0, 'cell': 48,
        'npc': {'name': 'Iara', 'lines': ['Iara: Que bom que vocês acordaram! A neve cobriu tudo e o Lobo da Geada tomou o santuário ao norte.',
                'Iara: Cada um de vocês tem um dom. Aqua anda sobre a água, Faísca salta abismos e Vento plana com o vento.',
                'Iara: Toquem nas estátuas pelo caminho: elas curam e guardam o seu progresso. Boa sorte!']},
        'hints': hints, 'map': rows}
os.makedirs('levels', exist_ok=True)
json.dump(data, open('levels/alvorada.json', 'w'), ensure_ascii=False, indent=1)
for i, r in enumerate(rows): print('%2d' % i, r)
