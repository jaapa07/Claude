"""Objetos de mão: pena e livro. Também pinta a haste e as fitas de tinta usadas em armas.py."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from malha import *

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
TR = '#141228'; OU, OU_CL, OU_ES = '#c8963f', '#f6dc97', '#7d5022'


# ================================================================ texturas dos objetos comuns
def pinta():
    A = Atlas(1024, 6); r = np.random.default_rng(5)
    t = A.nova('pena', 260, 500, (0, 0, 0, 255)).grad((0, '#e9fbff'), (.10, '#8fe3ff'), (.32, '#2f8df0'), (.66, '#1c4fc6'), (1, '#122a7c'))           # v=0 na ponta da pluma
    for i in range(58):                                                                                                                              # barbas
        v = .02 + i / 58 * .95
        for s in (-1, 1): t.linha([(.5, v + .05), (.5 + s * .26, v - .005), (.5 + s * .52, v - .035)], ('#0f2a86', '#66c4ff', '#17409f')[i % 3] + '90', 3.2, .5, n=10)
    t.linha([(.5, 0), (.5, 1)], '#eefaff', 9); t.linha([(.515, 0), (.515, 1)], '#7fb9ee', 3)
    for s, a, b in ((-1, .30, .36), (1, .52, .57), (-1, .70, .75)): t.poli([(.5 + s * .10, a + .02), (.5 + s * .55, a - .05), (.5 + s * .55, b - .05)], '#0c1f66')
    t = A.nova('calamo', 60, 200).grad((0, '#dff3ff'), (.5, '#9cc6ee'), (1, '#5f86c4'))
    t = A.nova('ouro', 160, 90).grad((0, '#fbe9b4'), (.3, OU_CL), (.55, OU), (1, OU_ES)); t.linha([(0, .16), (1, .16)], '#fff6d8', 5)
    t = A.nova('gema', 80, 80).grad((0, '#e6fbff'), (.4, '#4fb8ff'), (1, '#1a46b8'))
    t = A.nova('couro', 330, 410).grad((0, '#2c3a86'), (.5, '#23306f'), (1, '#1b2556')); t.aquarela(.16, 70, 4)
    for k, l, c in ((.045, 13, OU), (.045, 4, OU_CL), (.085, 4, OU)): t.linha([(k, k * .8), (1 - k, k * .8), (1 - k, 1 - k * .8), (k, 1 - k * .8), (k, k * .8)], c, l)
    for a in np.linspace(0, 2 * np.pi, 13)[:-1]: t.linha([(.5 + .10 * np.cos(a), .5 + .08 * np.sin(a)), (.5 + .27 * np.cos(a + .3), .5 + .22 * np.sin(a + .3))], OU, 5, .8)
    t.elipse(.5, .5, .30, .245, (0, 0, 0, 0), OU, 7); t.elipse(.5, .5, .13, .105, '#16205a', OU_CL, 6)
    t = A.nova('folhas', 200, 60).grad((0, '#f6e7c4'), (1, '#cdb07c'))
    for y in np.linspace(.08, .95, 9): t.linha([(0, y), (1, y)], '#a98a5a', 2)
    for k, nome in enumerate(('pagina_e', 'pagina_d')):
        t = A.nova(nome, 336, 420).grad((0, '#f7ead0'), (1, '#ecd8ae')); t.aquarela(.10, 90, 7 + k)
        for _ in range(26): x, y = r.random(2); t.elipse(x, y, r.uniform(.01, .05), r.uniform(.01, .04), '#c9a467' + '24')
        t.linha([(.06, .05), (.94, .05), (.94, .95), (.06, .95), (.06, .05)], '#b98f4c' + 'a0', 4)
        arq = os.path.join(RAIZ, 'assets', 'parchment', ('onca', 'defensor')[k] + '.png')
        if os.path.exists(arq):
            im = Image.open(arq).convert('RGBA'); w = int(.80 * t.w * t.ss); im = im.resize((w, int(im.size[1] * w / im.size[0]))); im.thumbnail((w, int(.56 * t.h * t.ss))); t.im.alpha_composite(im, ((t.im.size[0] - im.size[0]) // 2, int(.10 * t.im.size[1]))); t.d = ImageDraw.Draw(t.im)
        for i in range(6):
            y = .70 + i * .038; x = .12; 
            while x < .86: l = r.uniform(.03, .09); t.linha([(x, y), (min(x + l, .88), y + r.uniform(-.006, .006))], '#3a3f78' + 'd0', 5, .6); x += l + .022
    A.arruma(); return A


# ================================================================ pena: a ponta fica na origem e a pluma sobe em +Y
def pena(A):
    M = Malha()
    P, uv, C = tubo([(0, 0, 0), (0, .018, 0), (0, .040, 0), (0, .050, 0)], [.0008, .0042, .0062, .0056], None, 10, frente=(0, 0, 1)); M.soma(P.reshape(-1, 3), faces_grade(4, 11), A.uv('ouro', uv[..., ::-1].reshape(-1, 2) * [.2, 1]), orienta=C.reshape(-1, 3), traco=.5)
    cv = lambda y: np.stack([.050 * np.clip((y - .15) / .33, 0, 1)**1.9, y, 0 * y], -1)                            # leve curva para trás
    y = np.linspace(.046, .455, 14); P, uv, C = tubo(cv(y), np.interp(y, [.046, .16, .455], [.0050, .0046, .0012]), None, 8); M.soma(P.reshape(-1, 3), faces_grade(14, 9), A.uv('calamo', uv.reshape(-1, 2)), orienta=C.reshape(-1, 3), traco=.45)
    n = 26; v = np.linspace(0, 1, n); y = .150 + v * .335; e = cv(np.minimum(y, .455)) + np.stack([0 * y, np.maximum(y - .455, 0), 0 * y], -1)
    larg = np.interp(v, [0, .08, .30, .62, .86, .96, 1], [.004, .024, .043, .046, .030, .012, .001])
    dent = {-1: ((.34, .10), (.72, .08)), 1: ((.52, .11), (.83, .07))}
    for s in (-1, 1):                                                                                                # vexilo dos dois lados, com espessura para o contorno
        w = larg * (1.0 if s > 0 else .82) * np.prod([1 - .42 * np.exp(-((v - a) / (b * .28))**2) for a, b in dent[s]], 0); U = np.linspace(0, 1, 5); Pt = []
        for lado in (1, -1): Pt.append(np.stack([np.stack([e[:, 0] + (.012 * u**2) * 0 - .010 * u**2, e[:, 1] - .030 * u * w / .045, s * w * u + 0 * v], -1) + [lado * .0016 * (1 - u**2 * .9), 0, 0] for u in U], 1))
        for k, P in enumerate(Pt): M.soma(P.reshape(-1, 3), faces_grade(n, 5), A.uv('pena', np.stack(np.broadcast_arrays(.5 + s * U[None] * .5, 1 - v[:, None]), -1).reshape(-1, 2)), orienta=(e[:, None] - [(.05 if k == 0 else -.05), 0, 0]).repeat(5, 1).reshape(-1, 3), traco=.5, ao=.96, livre=np.repeat((U**2)[None], n, 0).ravel())
    return M


# ================================================================ livro aberto: lombada em Z, páginas para cima (+Y), topo da página em +Z
OSSOS_L = [('base', None, (0, 0, 0)), ('esq', 'base', (.004, 0, 0)), ('dir', 'base', (-.004, 0, 0)), ('folha', 'base', (0, .016, 0))]
def livro(A):
    """Devolve [(material, malha)]: capa e miolo no atlas; página esquerda, direita e a folha que vira (frente e verso) com UV de 0 a 1."""
    M = Malha(OSSOS_L); L, H = .185, .255; PE, PD, FF, FV = (Malha(OSSOS_L) for _ in range(4))
    for s, b, pg in ((1, 'esq', 'pagina_e'), (-1, 'dir', 'pagina_d')):                                              # +X é a esquerda de quem lê
        P, F, uv = caixa((s * L / 2 + s * .004, .004, 0), (L, .009, H), ch=.3); u = np.stack([(P[:, 0] * s - .004) / L, .5 - P[:, 2] / H], 1); M.soma(P, F, A.uv('couro', u), b)
        for z in (-1, 1): P, F, uv = caixa((s * (L - .012), .004, z * (H / 2 - .014)), (.036, .015, .036), ch=.35); M.soma(P, F, A.uv('ouro', np.clip(uv, 0, 1)), b, traco=.7)
        x = np.linspace(0, 1, 11); alto = .010 + .020 * np.sin(np.pi * np.clip(x * .88 + .10, 0, 1))**.55 * (1 - .25 * x); zz = np.linspace(-.5, .5, 9) * (H - .022)
        T = np.stack([np.repeat((s * (.004 + x * (L - .014)))[None], 9, 0), np.repeat(alto[None], 9, 0), np.repeat(zz[:, None], 11, 1)], -1); u = np.stack([np.repeat((x if s < 0 else 1 - x)[None], 9, 0), np.repeat((.5 - zz / (H - .022))[:, None], 11, 1)], -1)
        (PE if s > 0 else PD).soma(T.reshape(-1, 3), faces_grade(9, 11), u.reshape(-1, 2), b, orienta=(T * [1, 0, 1]).reshape(-1, 3) - [0, .1, 0], traco=.5)
        for (a, o) in ((T[0], (0, 0, 1)), (T[-1], (0, 0, -1)), (T[:, -1], (-s, 0, 0))):                               # laterais do miolo
            k = len(a); q = np.stack([a, a * [1, 0, 1] + [0, .007, 0]]); M.soma(q.reshape(-1, 3), faces_grade(2, k), A.uv('folhas', np.stack([np.tile(np.linspace(0, 1, k), 2), np.repeat([0, 1], k)], 1)), b, orienta=q.reshape(-1, 3) + np.array(o) * .1, traco=.5)
    P, uv, C = tubo([(0, .002, -H / 2), (0, .002, 0), (0, .002, H / 2)], .0085, None, 12); M.soma(P.reshape(-1, 3), faces_grade(3, 13), A.uv('couro', uv.reshape(-1, 2) * [.1, 1]), 'base', orienta=C.reshape(-1, 3))
    x = np.linspace(0, 1, 11); zz = np.linspace(-.5, .5, 7) * (H - .026)                                              # folha que vira, em pé no repouso
    T = np.stack([np.repeat((.012 * np.sin(np.pi * x))[None], 7, 0), np.repeat((.016 + x * (L - .020))[None], 7, 0), np.repeat(zz[:, None], 11, 1)], -1); u = np.stack([np.repeat(x[None], 7, 0), np.repeat((.5 - zz / (H - .026))[:, None], 11, 1)], -1)
    for k, X in ((1, FF), (-1, FV)): v = u.copy(); v[..., 0] = v[..., 0] if k > 0 else 1 - v[..., 0]; X.soma((T + [k * .0008, 0, 0]).reshape(-1, 3), faces_grade(7, 11), v.reshape(-1, 2), 'folha', orienta=(T - [k * .1, 0, 0]).reshape(-1, 3), traco=.4)
    return [('objeto', M), ('pag_e', PE), ('pag_d', PD), ('folha_f', FF), ('folha_v', FV)]


# ================================================================ armas de tinta (ponta para +Y, centro de giro na origem)
def pinta_armas():
    """rgb = cor da tinta, alfa = brilho dos veios."""
    A = Atlas(1024, 6); r = np.random.default_rng(9); NV, AZ, CI = '#070a26', '#1a3ae0', '#63d2ff'; tela = lambda n, w, h: A.nova(n, w, h, '#070a26')
    B = {}                                                       # telas de brilho, no mesmo recorte
    def nova(n, w, h): t = tela(n, w, h); B[n] = Tela(w, h, (0, 0, 0, 255), t.ss); return t, B[n]
    t, b = nova('lamina', 300, 620); t.grad((0, '#2f62ff'), (.18, '#142a9c'), (.55, '#0a1038'), (1, '#070a26'))                                   # u = largura (0..1), v=0 na ponta
    for s in (-1, 1):
        x = lambda k: .5 + s * k; t.poli([(x(.5), 0), (x(.5), 1), (x(.33), 1), (x(.36), .5), (x(.30), 0)], AZ); t.linha([(x(.47), 0), (x(.47), 1)], '#8fdcff', 9); b.linha([(x(.48), 0), (x(.48), 1)], '#8a8a8a', 10); t.linha([(x(.335), 1), (x(.36), .5), (x(.31), .05)], '#4f8dff', 5)
        for i in range(5): v = .16 + i * .17; q = [(x(.34), v), (x(.20), v + .03), (x(.10), v + .10), (x(.16), v + .16)]; t.linha(q, CI, 8, .45, n=18); b.linha(q, '#d8d8d8', 8, .45, n=18)
    t.linha([(.5, .02), (.5, .98)], '#2b56ff', 7); b.linha([(.5, .1), (.5, .98)], '#707070', 5)
    t, b = nova('haste', 120, 620); t.grad((0, '#0d1550'), (.5, '#070a26'), (1, '#0d1550'))
    for i in range(9): v = i / 9; q = [(0, v + .11), (.35, v + .075), (.65, v + .035), (1, v)]; t.linha(q, AZ, 12, .9, n=14); t.linha(q, CI, 4, .8, n=14); b.linha(q, '#b0b0b0', 5, .8, n=14)
    t, b = nova('aro', 160, 160); t.grad((0, '#0d1550'), (1, '#070a26')); t.linha([(0, .5), (1, .5)], CI, 30); t.linha([(0, .5), (1, .5)], '#eafaff', 12); b.linha([(0, .5), (1, .5)], '#ffffff', 34); t.linha([(0, .2), (1, .2)], AZ, 12)
    t, b = nova('chama', 160, 420); t.grad((0, '#2f6bff'), (.25, '#1430b0'), (.7, '#080c30'), (1, '#070a26')); t.linha([(.5, 0), (.42, .5), (.5, 1)], CI, 9, 1); b.linha([(.5, 0), (.42, .5), (.5, 1)], '#a8a8a8', 9, 1); t.linha([(.06, 0), (.06, 1)], '#4f8dff', 7); t.linha([(.94, 0), (.94, 1)], '#4f8dff', 7)
    t, b = nova('cabo', 120, 260); t.grad((0, '#0d1550'), (1, '#070a26'))
    for i in range(8): v = i / 8; t.linha([(0, v + .10), (1, v + .02)], AZ, 9); t.linha([(0, v + .02), (1, v + .10)], '#0f1f7a', 7); b.linha([(0, v + .10), (1, v + .02)], '#303030', 5)
    A.arruma(); return A, B

def salva_armas(A, B, arq):
    """Junta cor e brilho numa imagem só. O alfa vai de 24 a 255 porque o Godot repinta a cor de pixels quase transparentes."""
    A.salva(arq); im = Image.open(arq).convert('RGB'); g = Atlas(A.lado, A.m); g.t, g.pos = B, A.pos; g.salva(arq + '.b.png'); br = np.asarray(Image.open(arq + '.b.png').convert('L')).astype(float); os.remove(arq + '.b.png')
    im.putalpha(Image.fromarray((24 + br * 231 / 255).round().astype(np.uint8))); im.save(arq, optimize=True)

def lamina(M, A, perfil, esp, y0, quina=.0, bone=None, nome='lamina', cx=None):
    """perfil: [(y, meia largura)], losango com fio; esp = espessura no meio."""
    y, w = np.array(perfil, float).T; n = len(y); cx = np.zeros(n) if cx is None else np.asarray(cx, float); e = np.minimum(esp, w * .9); V = 1 - (y - y.min()) / (y.max() - y.min())
    for s in (1, -1):
        U = np.array([-1, -.62, 0, .62, 1.]); Z = np.array([0, .55, 1, .55, 0]); P = np.stack([cx[:, None] + w[:, None] * U, np.repeat((y + y0)[:, None], 5, 1), s * (e[:, None] * Z + .0006)], -1); c = np.stack([cx, y + y0, 0 * y - s * .4], -1)
        M.soma(P.reshape(-1, 3), faces_grade(n, 5), A.uv(nome, np.stack([np.repeat((U / 2 + .5)[None], n, 0), np.repeat(V[:, None], 5, 1)], -1).reshape(-1, 2)), bone, orienta=c[:, None].repeat(5, 1).reshape(-1, 3), livre=0.)

def fita_tinta(M, A, pts, raio, nome='chama', solta=1., n=26, lados=7):
    """Língua de tinta: tubo achatado que nasce grosso e termina em ponta."""
    C = curva(np.array(pts, float), n); u = np.linspace(0, 1, n); r = raio * np.sin(np.pi * np.clip(u * .93 + .035, 0, 1))**.75; P, uv, c = tubo(C, r, None, lados); M.soma(P.reshape(-1, 3), faces_grade(n, lados + 1), A.uv(nome, np.stack([uv[..., 0], 1 - np.repeat(u[:, None], lados + 1, 1)], -1).reshape(-1, 2)), orienta=c.reshape(-1, 3), traco=.6, livre=np.repeat((solta * u)[:, None], lados + 1, 1).ravel())


if __name__ == '__main__':
    sai = os.path.join(RAIZ, 'assets', 'weapons'); os.makedirs(sai, exist_ok=True); A = pinta(); A.salva(os.path.join(sai, 'objetos_cor.png'))
    grava_glb(os.path.join(sai, 'pena.glb'), [('objeto', pena(A))], nome='Pena'); grava_glb(os.path.join(sai, 'livro.glb'), livro(A), OSSOS_L, nome='Livro')
    # encaixe da pena na mão direita (o osso em repouso tem os eixos do mundo)
    from sakray import MAO, POS; import animar
    d, n, z = MAO['R']; B = np.stack([d, n, z], 1); eixo = B @ animar.EIXO_PENA; ponta = B @ (animar.GARRA_PENA * animar.KM) + eixo * animar.ALCANCE; y = -eixo; x = uni(np.cross(y, B @ [0, .3, 1.])); R = np.stack([x, y, np.cross(x, y)], 1)
    dl, nl, zl = MAO['L']; palma = np.stack([dl, nl, zl], 1)
    os.makedirs(os.path.join(RAIZ, 'data'), exist_ok=True); json.dump(dict(pena=dict(pos=ponta.round(5).tolist(), quat=quat(R).round(6).tolist()), palma_L=dict(pos=(palma @ [.085, .06, 0]).round(5).tolist(), normal=nl.round(5).tolist(), dedos=dl.round(5).tolist()), palma_R=dict(pos=(B @ [.085, .06, 0]).round(5).tolist(), normal=n.round(5).tolist(), dedos=d.round(5).tolist())), open(os.path.join(RAIZ, 'data', 'sakray_encaixes.json'), 'w'), indent=1)
