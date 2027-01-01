"""Descobre que arquivos cada capítulo abre e escreve partes.json (arquivo do pacote -> grupo). Precisa de strace.
uso: python3 tools/web/partes.py <cópia importada do projeto> <último capítulo> <pasta de rascunho>
Cada capítulo é uma letra só: 1 a 9 e depois a, b, c... (o 10 é "a").
Grupos: "comum" (tudo o que não está em partes.json), "c13" (só os capítulos 1 e 3), "musica" (as duas que tocam primeiro), "musicab" e "resto" (retratos e páginas de capítulos que ainda não existem)."""
import json, os, re, subprocess, sys
J, N, T = os.path.abspath(sys.argv[1]), int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(T, exist_ok=True); ps = []
for c in range(1, N + 1):
    for modo in ('', 'baus'):                       # uma volta normal e uma abrindo tudo o que há pelo caminho
        k = f'{c}{modo}'
        if os.path.exists(f'{T}/t{k}.txt') and 'FIM D' in open(f'{T}/r{k}.log').read(): continue      # já terminou da outra vez: só repete quem falhou
        e = dict(os.environ, XDG_DATA_HOME=f'{T}/d{k}'); ps.append(subprocess.Popen(['strace', '-f', '-qq', '-e', 'trace=openat', '-o', f'{T}/t{k}.txt', 'godot', '--headless', '--path', '.', '--fixed-fps', '60', '--', '--robo', f'--capitulo={c}', '--so', '--limite=300'] + (['--baus'] if modo else []), cwd=J, env=e, stdout=open(f'{T}/r{k}.log', 'w'), stderr=subprocess.STDOUT))
        if len(ps) == int(os.environ.get('PAR', 4)): [p.wait() for p in ps]; ps = []
[p.wait() for p in ps]; usa = {}; caps = '123456789abcdefghijklmnopqrstuvwxyz'[:N]
for n, c in enumerate(caps, 1):
    for modo in ('', 'baus'):
        assert 'FIM D' in open(f'{T}/r{n}{modo}.log').read(), f'o robô não terminou o capítulo {n} {modo}'
        for l in open(f'{T}/t{n}{modo}.txt', errors='ignore'):
            m = re.search(r'"([^"]*\.godot/imported/[^"]+)"', l)
            if m and 'ENOENT' not in l: usa.setdefault('.godot/imported/' + m[1].split('.godot/imported/')[1], set()).add(c)
r = {}; imp = {}
SO_COM_GENTE = {'borda.webp-': '19 20 21 22 23 24 25 26 27'}      # o que só abre conforme o jogador age (a geada do frio): o robô anda depressa e nem sempre vê
for p in list(usa):
    for nome, cs in SO_COM_GENTE.items():
        if '/' + nome in p: usa[p] |= {caps[int(c) - 1] for c in cs.split() if int(c) <= N}
for d, _, fs in os.walk(J + '/assets'):
    for f in fs:
        if f.endswith('.import'):
            for p in re.findall(r'"res://(\.godot/imported/[^"]+)"', open(f'{d}/{f}').read()): imp[p] = os.path.relpath(f'{d}/{f}', J)[7:-7]
elenco = json.load(open(J + '/data/elenco.json')); falam = ''.join(open(f'{J}/data/missoes/{f}').read() for f in os.listdir(J + '/data/missoes'))
futuro = {v.get('retrato', k) for k, v in elenco.items() if isinstance(v, dict) and f'"{k}"' not in falam}
capas = {json.load(open(f'{J}/data/missoes/{f}')).get('capa', 'vila') for f in os.listdir(J + '/data/missoes')}
SEMPRE = re.compile(r'(?!creatures/(caligrafo|sedento|sincelo|fera|monge|moldura|copiador|rasgado|capitao|escultor))(creatures|weapons|vfx|parchment|ui)/')      # o que o jogador leva consigo de um capítulo para outro
for p in set(usa) | set(imp):
    if p.endswith('.oggvorbisstr'): continue          # os sons curtos são todos preparados na abertura
    u = ''.join(sorted(usa.get(p, ''))); s = imp.get(p, '')
    if u and u != caps and not SEMPRE.match(s) and s.split('/')[-1].split('.')[0] not in capas: r[p] = 'c' + u
    elif not u and re.match(r'ui/retratos/', s) and s.split('/')[-1].split('.')[0] in futuro: r[p] = 'resto'
for p in os.listdir(J + '/.godot/imported'):
    q = '.godot/imported/' + p
    if p.endswith('.oggvorbisstr') and os.path.exists(J + '/audio/musica/' + p.split('.ogg-')[0] + '.ogg'): r[q] = 'musica' if p.split('.')[0] in ('exploracao', 'combate') else 'musicab'
for f in os.listdir(J + '/audio/musica'):
    if f.endswith('.import'):
        for p in re.findall(r'"res://(\.godot/imported/[^"]+)"', open(f'{J}/audio/musica/{f}').read()): imp[p] = '../audio/musica/' + f[:-7]
for p in list(r):                                   # a ficha .import vai junto: sem ela o jogo sabe que o arquivo ainda não chegou
    if p in imp: r[os.path.normpath('assets/' + imp[p] + '.import')] = r[p]
json.dump(dict(sorted(r.items())), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'partes.json'), 'w'), indent=0); print(len(r), 'arquivos fora do comum')
