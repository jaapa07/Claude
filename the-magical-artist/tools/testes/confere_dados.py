#!/usr/bin/env python3
"""Confere os dados da história sem abrir o jogo: python3 tools/testes/confere_dados.py

1. Nenhum nome de personagem escrito em script nem em missão (os nomes moram só em data/elenco.json).
2. Ninguém é chamado pelo nome antes de o rosto voltar.
3. Todo papel, página, pintura, retrato, cena, monstro, som e música citados existem.
4. Nenhuma fala passa de três linhas da caixa de diálogo.
5. Os valores da luta (data/diversao.json) e os traços (data/tracos.json) têm o formato que o código espera.
6. As gotas, os vasos e os caixotes (data/brindes) estão em lugares possíveis e não se repetem.
"""
import glob, json, os, re, sys

RAIZ = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
os.chdir(RAIZ)
ruins, avisos = [], []
elenco = json.load(open('data/elenco.json'))
presos = [k for k, v in elenco.items() if v.get('preso')]
nomes = {v['nome']: k for k, v in elenco.items() if v['nome'] != '???'}
scripts = {p: open(p).read() for p in glob.glob('scripts/**/*.gd', recursive=True)}
missoes = {p: open(p).read() for p in glob.glob('data/missoes/*.json')}

# 1. nomes soltos
for p, s in {**scripts, **missoes}.items():
    for nome, papel in nomes.items():
        if papel in ('heroi', 'tinta'):      # o herói e a Tinta podem ser citados em comentário; em texto de tela, só por {papel}
            alvo = s if p.endswith('.json') else '\n'.join(re.findall(r'"[^"\n]*"', s))
            if papel == 'tinta': continue    # tinta também é a tinta da pena
        else: alvo = s
        if re.search(r'(?<![\w/])%s(?!\w)' % re.escape(nome), alvo): ruins.append('nome escrito fora do elenco: %s em %s' % (nome, p))

# 2 e 3. percorre as missões na ordem
def textos(x):
    """Todas as falas de um pedaço de missão: (quem, texto)."""
    if isinstance(x, dict):
        if isinstance(x.get('texto'), str): yield x.get('quem', ''), x['texto']
        for k, v in x.items():
            if k != 'texto': yield from textos(v)
    elif isinstance(x, list):
        if len(x) in (2, 3) and all(isinstance(q, str) for q in x) and x[0] in elenco: yield x[0], x[1]
        else:
            for v in x: yield from textos(v)
    elif isinstance(x, str) and ' ' in x: yield '', x

def existe(rel, oque):
    if not os.path.exists(rel): ruins.append('%s não existe: %s' % (oque, rel))

try:
    from PIL import ImageFont
    fonte = ImageFont.truetype(glob.glob('assets/fonts/*istoria*.ttf')[0] if glob.glob('assets/fonts/*istoria*.ttf') else sorted(glob.glob('assets/fonts/*.ttf'))[0], 32)
except Exception: fonte = None

ordem = ['data/missoes/mundo1.json'] + sorted(p for p in missoes if '/cap' in p); de_antes = set(); usados = {}
FORMAS = set(re.findall(r'^\t\t\t"(\w+)": ', scripts['scripts/story/dark_room.gd'], re.M)); no_escuro = False; meio = 0
LAMPADAS = {'apagada', 'acesa', 'quebrada', 'azul'}
for p in ordem:
    s = missoes[p]; r = json.loads(s); livres = set(de_antes); vistos = set(de_antes)      # quem ganhou o rosto num capítulo continua com ele nos outros
    fase = json.load(open('data/fases/%s.json' % r.get('fase', r['mundo']))); lamps = {l['id'] for l in fase.get('lampadas', []) + r.get('lampadas', [])}; vaos_ = {l['id'] for l in fase.get('lacunas', []) + r.get('lacunas', []) + fase.get('portoes', []) + fase.get('deserto', {}).get('toldos', []) + fase.get('deserto', {}).get('canais', [])}
    onde_luz = {l['id']: l['x'] for l in fase.get('lampadas', []) + r.get('lampadas', [])}
    for m in r['missoes']:                                                                # um fogo obrigatório atrás do muro prende o jogador para sempre (foi assim no 21)
        muro = m.get('inicio', {}).get('muro') or 1e9
        for i, q in enumerate(m['passos']):
            muro = q.get('x', 1e9) if q['tipo'] == 'muro' else q.get('muro', muro) if q['tipo'] == 'muda' else muro
            if q['tipo'] == 'lampada' and q.get('que') in ('acende', 'refaz'):
                for k in q.get('ids', [q.get('id', '')]):
                    if onde_luz.get(k, -1e9) > muro + 2.0: ruins.append('%s %d: a luz "%s" (x %.1f) fica depois do muro (x %.1f)' % (m['id'], i, k, onde_luz[k], muro))
    if not r.get('fim', {}).get('frase'): ruins.append('%s: falta fim.frase (a tela de fim quando ainda não há o próximo capítulo)' % p)
    def confere(pedaco, onde):
        for quem, t in textos(pedaco):
            for papel in re.findall(r'\{(\w+)\}', t):
                if papel not in elenco: ruins.append('%s: papel desconhecido {%s}' % (onde, papel))
                elif papel in presos and papel not in livres: ruins.append('%s: {%s} é chamado pelo nome antes de o rosto voltar: %s' % (onde, papel, t[:60]))
            if quem and quem not in elenco: ruins.append('%s: quem é "%s"?' % (onde, quem))
    confere(r.get('prologo', []), 'prólogo'); confere(r.get('quedas', []), 'quedas')
    for q in r.get('prologo', []): existe('assets/story/%s.webp' % q['pintura'], 'pintura')
    for g in r.get('gente', []):
        if g['quem'] not in elenco: ruins.append('gente: "%s" não está no elenco' % g['quem'])
    for m in r['missoes']:
        if m['id'] in usados: ruins.append('missão "%s" repetida em %s e %s' % (m['id'], usados[m['id']], p))
        usados[m['id']] = p; ini = m.get('inicio', {})
        for k, e in ini.get('lampadas', {}).items():
            if k not in lamps or e not in LAMPADAS: ruins.append('%s: lanterna "%s" (%s) não existe' % (m['id'], k, e))
        for i, q in enumerate(m['passos']):
            onde = '%s %d (%s)' % (m['id'], i, q['tipo'])
            if q['tipo'] == 'pintar_pessoa': vistos.add(q['quem'])
            if q['tipo'] == 'rostos':
                confere(q.get('antes', []), onde)
                for g in q['pessoas']:
                    if g['quem'] not in vistos: avisos.append('%s: o rosto de "%s" volta antes da voz' % (onde, g['quem']))
                    livres.add(g['quem']); confere(g['falas'], onde)
                confere(q.get('depois', []), onde)
            else: confere(q, onde)
            for a, pasta in (('desenho', 'assets/parchment/%s.png'), ('nome_pagina', 'data/summons/%s.tres')):
                if a in q: existe(pasta % q[a], a)
            if q['tipo'] == 'pagina': existe('data/summons/%s.tres' % q['nome'], 'página')
            if q['tipo'] == 'cena': existe('scripts/story/%s.gd' % q['nome'], 'cena')
            if q['tipo'] == 'chefe': existe('data/enemies/%s.tres' % q['quem'], 'chefe')
            if q['tipo'] == 'lampada':
                for k in q.get('ids', [q.get('id')]):
                    if k not in lamps: ruins.append('%s: lanterna "%s" não existe' % (onde, k))
            if q['tipo'] == 'interior': no_escuro = bool(q.get('escura')); meio = q.get('meio', 0)
            if q['tipo'] in ('achado', 'velas', 'breu_preso') and not no_escuro: ruins.append('%s: só existe numa sala às escuras' % onde)
            if q['tipo'] == 'achado':
                if abs(q['x']) > meio - .8: ruins.append('%s: fora da sala' % onde)
                if set(q['tracos']) - FORMAS: ruins.append('%s: não sei desenhar %s' % (onde, set(q['tracos']) - FORMAS))
            if q['tipo'] == 'apanha':
                gr = {g['id']: g['n'] for g in json.load(open(p.replace('missoes', 'brindes')))['gotas']}
                if gr.get(q['grupo'], 0) < q['n']: ruins.append('%s: o grupo %s não tem %d' % (onde, q['grupo'], q['n']))
            if q['tipo'] == 'lacuna' and q['id'] not in vaos_: ruins.append('%s: lacuna "%s" não existe' % (onde, q['id']))
            if q['tipo'] == 'defesa':
                em = [o['em'] for o in q['ondas']]
                if em != sorted(em) or em[-1] >= q['seg']: ruins.append('%s: as ondas vêm em ordem e antes do fim' % onde)
                if set(q['postes']) - lamps: ruins.append('%s: poste que não existe' % onde)
                for o in q['ondas']:
                    if 'voz' in o and len(o['voz'][1]) > 90: ruins.append('%s: voz comprida: %s' % (onde, o['voz'][1]))
            for onda in q.get('ondas', []):
                for e in (onda['quem'] if isinstance(onda, dict) else onda): existe('data/enemies/%s.tres' % e[0], 'monstro')
            for lista in ('paineis', 'fim', 'lembranca'):
                for v in (q.get(lista) or []) + [x for c in q.get('cenas', []) for x in c.get(lista, [])]:
                    if isinstance(v, dict) and 'pintura' in v: existe('assets/story/%s.webp' % v['pintura'], 'pintura')
            if fonte and q['tipo'] == 'fala':
                larg = 1040 - 282 - 66; linhas, atual = 1, ''
                for w in re.sub(r'\{(\w+)\}', lambda k: elenco.get(k[1], {}).get('nome', k[1]), q['texto']).split():
                    junto = (atual + ' ' + w).strip()
                    if fonte.getlength(junto) > larg: linhas += 1; atual = w
                    else: atual = junto
                if linhas > 3: avisos.append('%s: fala de %d linhas vira duas folhas' % (onde, linhas))
            if q['tipo'] == 'musica' and q['nome'] and os.path.isdir('audio/musica'): existe('audio/musica/%s.ogg' % q['nome'], 'música')
    faltam = [g['quem'] for g in r.get('gente', []) if g['quem'] not in livres and elenco[g['quem']].get('preso') and r.get('parte', 1) >= elenco[g['quem']].get('volta_em', 0)]      # volta_em: o capítulo em que o rosto volta
    de_antes |= livres
    if faltam: ruins.append('%s: terminam sem rosto: %s' % (p, ', '.join(faltam)))

for k in elenco:
    if k != 'sombra' and not os.path.exists('assets/ui/retratos/%s.webp' % elenco[k].get('retrato', k)): avisos.append('retrato ainda não existe: ' + k)

# sons citados no código
sons = set()
for p, s in scripts.items(): sons |= set(re.findall(r'Sound\.toca\("(\w+)"', s)) | {x for q in re.findall(r'Sound\.toca\(([^)]*\bif\b[^)]*)\)', s) for x in re.findall(r'"(\w+)"', q)}
musicas = {x for s in scripts.values() for x in re.findall(r'Sound\.musica\("(\w+)"', s)}
if os.path.isdir('audio/sfx'):
    for n in sorted(sons): existe('audio/sfx/%s.ogg' % n, 'som')
    for f in glob.glob('audio/sfx/*.ogg'):
        n = os.path.basename(f)[:-4]
        if n not in sons and not any('"%s"' % n in s for s in scripts.values()): avisos.append('som sem uso: ' + n)
    for n in sorted(musicas): existe('audio/musica/%s.ogg' % n, 'música')
else: avisos.append('ainda não há áudio; o código pede: %s | músicas: %s' % (' '.join(sorted(sons)), ' '.join(sorted(musicas))))

# 5. valores da luta
d = json.load(open('data/diversao.json'))
def pede(ok, oque):
    if not ok: ruins.append('diversao.json: ' + oque)
def sobe(l, estrito=True): return all(b > a if estrito else b >= a for a, b in zip(l, l[1:]))
cb = d['combo']
for k in ('niveis', 'nomes', 'tinta', 'brilho', 'rastro', 'claro', 'volume'): pede(len(cb[k]) == 4, 'combo.%s precisa de quatro valores, um por nível' % k)
pede(cb['niveis'][0] == 0 and sobe(cb['niveis']), 'combo.niveis começa em 0 e sobe'); pede(sobe(cb['escala']), 'combo.escala sobe'); pede(all(x % 12 in (0, 3, 5, 7, 10) for x in cb['escala']), 'combo.escala sai da pentatônica de ré menor')
pede(0.5 < cb['tempo'] <= cb['tempo_toque'] < 8, 'combo.tempo'); pede(sobe(cb['tinta'], False) and sobe(cb['brilho'], False), 'combo: nível maior não pode render menos')
eq = d['esquiva']; pede(0.1 <= eq['janela'] <= 0.42, 'esquiva.janela'); pede(0 < eq['ritmo'] < 1 and eq['lento'] < 1, 'esquiva: câmera lenta'); pede(len(eq['palavra']) <= 16, 'esquiva.palavra comprida')
pi = d['pincelada']; pede(1.0 <= pi['alcance'] <= 1.6 and 0.2 <= pi['dur'] <= 0.5 and 0 < pi['dano'] < 9, 'pincelada: curta, rápida e mais fraca que a lança')
go = d['gotas']; pede(sobe(go['escala']) and all(x % 12 in (0, 3, 5, 7, 10) and x <= 24 for x in go['escala']), 'gotas.escala sobe pela pentatônica'); pede(0 < go['tinta'] <= 5 and 0 < go['tinta_solta'] <= 6 and go['dourada'] > 0, 'gotas: tinta')
po = d['potes']; pede(0 < po['chance'] <= 0.15 and 5 <= po['garantido'] <= 20 and 0 <= po['capim'] <= 0.3, 'potes')
vo = d['volta']; pede(vo['cai'] + vo['cobre'] + vo['mostra'] + vo['lava'] <= 2.0, 'volta: quem cai precisa jogar de novo em até 2 s'); pede(0.3 <= vo['surdo'] <= vo['cai'] + vo['cobre'] + vo['mostra'], 'volta.surdo'); pede(0.6 <= vo['resto'] <= 2.5, 'volta.resto: tempo de ler')
re_ = d['retoque']; pede(0.12 <= re_['espera'] <= 0.35 and 0.5 <= re_['seg'] <= 1.5, 'retoque: tempos'); pede(10 <= re_['cura'] <= 45 and 10 <= re_['custo'] <= 60, 'retoque: custo e cura'); pede(0.2 <= re_['ensina'] <= 0.8, 'retoque.ensina')
fq = d['fraquezas']; golpes, mons = fq['golpes'], fq['monstros']; paginas = {os.path.basename(p)[:-5] for p in glob.glob('data/summons/*.tres')}; conta = set(re.findall(r'"(\w+)"', re.search(r'const DA_ARMA := \[(.*?)\]', scripts['scripts/combat/ink_traits.gd']).group(1))) | {'volta', 'devolvido', 'especial'}
pede(1.3 <= fq['vantagem'] <= 2.0 and 0.5 <= fq['desvantagem'] <= 0.85, 'fraquezas: a diferença precisa ser sentida sem travar a luta')
for k, v in golpes.items(): pede(os.path.exists('assets/ui/icones/%s.png' % v['icone']), 'fraquezas: golpe "%s" sem ícone' % k); pede(set(v['vale']) <= conta, 'fraquezas: "%s" fala de um golpe que não existe' % k); pede(len(v['nome']) <= 9, 'fraquezas: nome "%s" não cabe no livro' % v['nome'])
for k, v in mons.items():
    pede(os.path.exists('data/enemies/%s.tres' % k), 'fraquezas: monstro "%s" não existe' % k)
    if 'como' in v: pede(v['como'] in mons, 'fraquezas: "%s" copia quem não existe' % k); continue
    pede(set(v['teme'] + v['aguenta']) <= set(golpes) | paginas, 'fraquezas: "%s" fala de golpe ou página que não existe' % k); pede(not set(v['teme']) & set(v['aguenta']), 'fraquezas: "%s" teme e aguenta a mesma coisa' % k); pede(len(v['teme']) >= 2 and v['aguenta'], 'fraquezas: "%s" precisa temer dois golpes e aguentar um' % k)
certos = [v for v in mons.values() if 'como' not in v]
for r in ['corte', 'ponta'] + sorted(set(paginas) - {'copia'}): pede(any(r in v['teme'] for v in certos) and any(r in v['aguenta'] for v in certos), 'fraquezas: "%s" precisa vencer um monstro e sofrer com outro' % r)
pedidos = {x for s in scripts.values() for x in re.findall(r'Game\.ensina\("(\w+)"|ajuste\.ensina\.(?!has\b)(\w+)', s) for x in x if x} | {'bau', 'lacre_bau', 'lacre_portao', 'lacre_porta'}      # as últimas nascem de f.que
for k in sorted(pedidos | set(d['ensina'])):
    t = d['ensina'].get(k); pede(t is not None, 'falta a explicação "%s"' % k); pede(k in pedidos, 'explicação sem uso: ' + k)
    if t is None: continue
    pede(len(t) <= 110, 'explicação "%s" comprida (%d letras)' % (k, len(t)))
    for papel in re.findall(r'\{(\w+)\}', t): pede(papel in elenco and papel not in presos, 'explicação "%s" chama {%s}' % (k, papel))
    for nome in nomes: pede(nome == 'Tinta' or not re.search(r'(?<!\w)%s(?!\w)' % re.escape(nome), t), 'explicação "%s" tem nome solto' % k)

tj = json.load(open('data/tracos.json')); etq, trs = tj['etiquetas'], tj['tracos']
def quer(ok, oque):
    if not ok: ruins.append('tracos.json: ' + oque)
quer(len(trs) >= 9, 'menos de nove traços'); quer(all(sum(v['etiquetas'][0] == e for v in trs.values()) >= 1 for e in etq), 'toda etiqueta precisa de um traço')
for k, v in etq.items(): quer(len(v['nome']) <= 12 and re.fullmatch('#[0-9a-f]{6}', v['cor']), 'etiqueta "%s"' % k); quer(os.path.exists('assets/ui/icones/%s.png' % v['icone']), 'etiqueta "%s" sem ícone' % k)
acoes = set(re.findall(r'"(\w+)": "', re.search(r'const ICONES := \{(.*?)\}', scripts['scripts/ui/hud.gd']).group(1))) | {'atacar', 'segurar'}
for k, v in trs.items():
    quer(v['etiquetas'] and all(e in etq for e in v['etiquetas']), '"%s" com etiqueta desconhecida' % k); quer(v['liga']['com'] in etq, '"%s" combina com etiqueta desconhecida' % k); quer(os.path.exists('assets/ui/tracos/%s.png' % k), '"%s" sem desenho' % k)
    quer(len(v['nome']) <= 18, 'nome comprido: ' + v['nome']); quer(len(v['texto']) <= 64, '"%s": texto de %d letras não cabe no papiro' % (k, len(v['texto']))); quer(len(v['liga']['texto']) <= 36, '"%s": combinação de %d letras não cabe' % (k, len(v['liga']['texto'])))
    quer(v['dica'][0] in acoes and len(v['dica'][1]) <= 44, '"%s": dica' % k); quer(v.get('precisa', '') in ('', 'pagina', 'retoque'), '"%s" precisa de algo que o código não conhece' % k); quer('"%s"' % k in scripts['scripts/combat/ink_traits.gd'], '"%s" não faz nada' % k)
    outros = [q for q, w in trs.items() if q != k and v['liga']['com'] in w['etiquetas']]; quer(outros, '"%s" não tem com quem combinar' % k)
mc = tj['manchas']; quer(3 <= mc['limite'] <= 8 and mc['dura'] >= 3 and 1 <= trs['ponta_molhada']['limite'] < mc['limite'], 'manchas')
for p, s in missoes.items():
    ped = [q for mi in json.loads(s)['missoes'] for q in mi['passos'] if q['tipo'] == 'tracos']; quer([q['vez'] for q in ped] == list(range(1, len(ped) + 1)), '%s: as ofertas precisam contar 1, 2, 3 (campo vez)' % p); quer(all(q['padrao'] in trs for q in ped) and len({q['padrao'] for q in ped}) == len(ped), '%s: padrao das ofertas' % p)
    for q in ped: quer(len(q.get('linha', '')) <= 70, '%s: linha da oferta %d comprida' % (p, q['vez']))

# 6. o que dá para apanhar e quebrar
pecas = set(re.findall(r'^\t"(\w+)": \{"r"', scripts['scripts/fun/breakables.gd'], re.M))
for p in glob.glob('data/brindes/*.json'):
    b = json.load(open(p)); ids = [g['id'] for g in b['gotas']]; fase = json.load(open(p.replace('brindes', 'fases'))) if os.path.exists(p.replace('brindes', 'fases')) else {}
    mis = p.replace('brindes', 'missoes')
    if not fase and os.path.exists(mis): fase = json.load(open('data/fases/%s.json' % json.load(open(mis)).get('fase', 'mundo1')))
    perfil = fase.get('perfil', []); piso = lambda x: next((a[1] + (c[1] - a[1]) * (x - a[0]) / (c[0] - a[0]) for a, c in zip(perfil, perfil[1:]) if a[0] <= x < c[0]), 0.0)      # a altura das gotas conta do chão dali
    x0, x1 = (fase.get('limites') or [-1e9, 1e9])[:2]; buracos = fase.get('buracos', [])
    if len(set(ids)) != len(ids): ruins.append('%s: grupo de gotas com número repetido' % p)
    for g in b['gotas']:
        if not 1 <= g['n'] < 100: ruins.append('%s: grupo %d com %d gotas' % (p, g['id'], g['n']))
        for q in (g['de'], g['ate']):
            if not (x0 < q[0] < x1 and (0.3 <= q[1] <= 4.5 or 0.3 <= q[1] - piso(q[0]) <= 3.6) and -2.7 <= q[2] <= 2.5): ruins.append('%s: gotas %d fora do alcance em %s' % (p, g['id'], q))
    for q in b.get('segredos', []):
        if not (x0 < q['x'] < x1 and -2.0 <= q['z'] <= 1.6 and 0 <= q['fig'] < 5): ruins.append('%s: segredo %s fora do alcance' % (p, q['id']))
        if len(q.get('fala', ['', ''])[1]) > 90: ruins.append('%s: voz comprida em %s' % (p, q['id']))
    if len({q['id'] for q in b.get('segredos', [])}) != len(b.get('segredos', [])): ruins.append('%s: segredo repetido' % p)
    lugares = set()
    for i, c in enumerate(b['coisas']):
        if c[0] not in pecas: ruins.append('%s: não sei quebrar "%s"' % (p, c[0]))
        if not (x0 < c[1] < x1 and -2.7 <= c[2] <= 2.5): ruins.append('%s: %s %d fora do caminho' % (p, c[0], i))
        for a in buracos:
            if a[0] - 0.4 < c[1] < a[1] + 0.4: ruins.append('%s: %s %d em cima do buraco' % (p, c[0], i))
        chave = (c[1], c[2], c[5] if len(c) > 5 else 0)
        if chave in lugares: ruins.append('%s: duas coisas no mesmo lugar: %s' % (p, chave))
        lugares.add(chave)
    vaos = {l['id']: l for l in fase.get('lacunas', []) + fase.get('portoes', []) + fase.get('portas', []) + fase.get('deserto', {}).get('toldos', []) + fase.get('deserto', {}).get('canais', [])}
    for i, c in enumerate(b['coisas']):
        for l in vaos.values():
            if l.get('que') == 'degrau' and l['y'] < 2.3 and abs(c[1] - l['x']) < 1.6 and abs(c[2] - l['z']) < 1.2 or l.get('que') == 'lanterna' and abs(c[1] - l['x']) < 0.7 and abs(c[2] - l['z']) < 0.8: ruins.append('%s: %s %d dentro de "%s"' % (p, c[0], i, l['id']))
    for k, q in b.get('lacunas', {}).items():
        if k not in vaos: ruins.append('%s: não há lacuna "%s" na fase' % (p, k))
        if 'voz' in q and (q['voz'][0] not in elenco or len(q['voz'][1]) > 90): ruins.append('%s: voz de "%s" comprida ou de alguém que não existe' % (p, k))
for a in avisos: print('aviso  ', a)
for a in ruins: print('DEFEITO', a)
# ---- fechaduras (data/fases), prêmios dos baús e níveis das páginas
PAGINAS = {'onca', 'golem', 'mancha_viva', 'olho', 'espada', 'defensor'}; fa = json.load(open('data/fases/mundo1.json')); fe = fa.get('fechaduras', []); ids = [f['id'] for f in fe]; lug = json.load(open('data/missoes/mundo1.json'))['lugares']
pede(len(ids) == len(set(ids)), 'fechadura com id repetido'); pede(sobe([l[0] for l in lug]), 'lugares fora de ordem')
for f in fe:
    o = 'fechadura %s: ' % f['id']; pede(f['abre'] in PAGINAS | {'pincel', 'lanca'}, o + 'página que não existe: ' + f['abre']); pede(f.get('que', 'bau') in d['fechaduras']['nomes'], o + 'tipo desconhecido'); pede(1 <= f.get('nivel', 1) <= 3, o + 'nível'); pede(fa['limites'][0] < f['x'] < fa['limites'][1] and f['x'] >= lug[0][0], o + 'fora do mundo ou sem nome de lugar')
    pr = f.get('premios', []); pede(f.get('que', 'bau') != 'bau' or len(pr) == 3 and len(set(pr)) == 3, o + 'todo baú tem três prêmios diferentes')
    for q in pr: pede(q in d['baus'], o + 'prêmio desconhecido: ' + q); pede(os.path.exists('assets/parchment/%s.png' % q), o + 'sem desenho: ' + q)
for k, q in d['baus'].items():
    pede(all(q.get(c) for c in ('nome', 'linha', 'aviso')), 'baú %s: falta texto' % k)
    for c in ('tinta', 'vida'): pede(c not in q or '+%d' % q[c] in q['aviso'] and '+%d' % q[c] in q['linha'], 'baú %s: o texto não diz o número certo' % k)
pede(len(d['niveis']['nomes']) == 4 and len(d['niveis']['ganha']) == 4, 'níveis: três nomes e três textos')
if os.path.exists('data/niveis.json'): pede(json.load(open('data/niveis.json'))['nomes'] == d['niveis']['nomes'][1:], 'níveis: nomes diferentes em niveis.json e diversao.json')
print('dados conferidos: %d defeito(s), %d aviso(s)' % (len(ruins), len(avisos)))
sys.exit(1 if ruins else 0)
