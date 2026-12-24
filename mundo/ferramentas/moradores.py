# Os moradores da ilha: medidas, escultura e roupa de cada um. Uso: python moradores.py [ids...]
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from escultor import *; from escultor import _cel, _rui
AQUI = os.path.dirname(os.path.abspath(__file__)); DEST = os.path.dirname(AQUI); OURO = '#d9a441'

def pelagem(base, barriga=None, rosto=None, pontas=None, desenho=None, foco=(0, .12, .16), forca=.13):
    B, U = L(base), None if barriga is None else L(barriga)
    def f(t):
        c = np.repeat(B[None], len(t.p), 0); c = c * (.86 + .28 * fbm(t.p, 9., 3))[:, None]
        if U is not None: fr = sm(.0, .05, t.p[:, 2]) * sm(.105, .06, t.q[:, 0]) * sm(.07, .03, t.h[:, 1]); c = mix(c, U, fr[:, None])
        if pontas is not None: J = t.b.J; k = sm(.13, .05, np.abs((t.q - J['pu']) @ t.b.db) + 0 * t.q[:, 0]) * (t.q[:, 0] > J['co'][0]); k = np.maximum(k * ((t.q - J['pu']) @ t.b.db > -.09), sm(.22, .12, t.p[:, 1]) * (t.p[:, 2] > -.12)); c = mix(c, L(pontas), k[:, None])
        if rosto: c = rosto(t, c)
        if desenho: c = desenho(t, c)
        f = np.where(t.h[:, 1] > -.02, fios(t.p, t.b.H(*foco)), fios(t.p)); f = .5 + (f - .5) * np.where(c.mean(1) > .7, .55, 1.); return c * (1 - forca + 2 * forca * f)[:, None]
    return f
def pelo_relevo(foco=(0, .12, .16), alt=.0026): return lambda p, b: alt * np.where(p[:, 1] > b.J['cabeca'][1] - .02 * b.hs, fios(p, b.H(*foco)), fios(p))
def pinta(c, cor, k): return mix(c, L(cor), np.clip(k, 0, 1)[:, None])
def bolha(h, c, r, m=.35): q = (h - A3(*c)) / A3(*r); d = np.sqrt((q * q).sum(1)); return sm(1 + m, 1 - m, d)
def sorte(n):
    r = np.random.RandomState(n); return lambda: float(r.rand())
def listras(c1, c2, n=48., corta=.2, braco=True):
    def f(t):
        s = t.p[:, 1].copy(); k = t.q[:, 0] > t.b.J['om'][0] + .02; s[k] = -((t.q[k] - t.b.J['om']) @ t.b.db) ; return mix(np.repeat(L(c1)[None], len(s), 0), L(c2), sm(corta - .15, corta + .15, np.sin(s * n))[:, None]) * (.88 + .22 * fbm(t.p, 14., 3))[:, None]
    return f
def pano(c, claro=.12): return lambda t: L(c)[None] * (1 - claro + 2 * claro * fbm(t.p, 12., 3))[:, None]

# ---- peças de roupa que se repetem
def calca(b, cor, ate=.9, t=.014, cinto='#4a2f1e', fivela=OURO, **o):
    c = b.nova('calca', pano(cor) if isinstance(cor, str) else cor, k=.04, relevo=tecido, dobra=.007, **o); b.tronco(c, t, k=.05); b.pernas(c, t, ate); y = b.J['bacia'][1] + .075; yb = b.J['jo'][1] + (b.J['to'][1] - b.J['jo'][1]) * (ate - .5) * 2 if ate > .5 else b.J['jo'][1] - .03; c.corte = lambda p, q: np.maximum(p[:, 1] - y, yb - p[:, 1])
    if cinto: z = b.nova('cinto', cinto, k=.05, relevo=couro); b.tronco(z, t + .009); z.corte = lambda p, q: np.abs(p[:, 1] - y + .012) - .019; f = b.nova('fivela', fivela, metal=1.); fz = frente(b, z, y - .012); f.poe(caixa((0, y - .012, fz), (.027, .024, .008), .005), 'bacia'); f.poe(caixa((0, y - .012, fz + .006), (.016, .013, .012), .003), 'bacia', op='-')
    return c
def frente(b, c, y, x=0., z0=.45): # onde a camada c aparece vista de frente
    z = np.linspace(z0, -.1, 1200, dtype=F); p = np.stack([np.full(1200, x, F), np.full(1200, y, F), z], 1); d = c.d(p, np.abs(p) * A3(1, 0, 0) + p * A3(0, 1, 1)); k = np.where(d < 0)[0]; return float(z[k[0]]) if len(k) else 0.
def camisa(b, cor, t=.013, manga=.45, desce=.0, gola=.05, **o):
    o.setdefault('dobra', .007); c = b.nova('camisa', pano(cor) if isinstance(cor, str) else cor, k=.05, relevo=tecido, **o); b.tronco(c, t); b.braco(c, t, manga); y0 = b.J['bacia'][1] + .05 - desce; yt = max(b.J['cabeca'][1] - gola, b.J['tronco'][1] + .447); J = b.J; sm_ = J['om'] if manga < .5 else J['co']; L_ = (J['co'] - J['om'] if manga < .5 else J['pu'] - J['co']); e = sm_ + L_ * (manga * 2 if manga < .5 else manga * 2 - 1); ax = b.db
    c.corte = lambda p, q: np.maximum(np.maximum(y0 - p[:, 1], p[:, 1] - yt), np.where(q[:, 0] > J['om'][0] + .36 * (J['om'][1] - p[:, 1]), (q - e) @ ax, -1.)); return c
def aberto(w0, w1, ya, yb, z=.0): # abertura na frente de um colete ou casaco
    return lambda p, q: np.minimum(mix(w0, w1, np.clip((p[:, 1] - ya) / (yb - ya), 0, 1)) - q[:, 0], p[:, 2] - z)
def colete(b, cor, t=.026, desce=.02, w=(.03, .085), debrum=(OURO, .012, 1.), relevo=couro, **o):
    c = b.nova('colete', cor, k=.05, relevo=relevo, debrum=debrum, **o); b.tronco(c, t); y0 = b.J['bacia'][1] + .045 - desce; yt = max(b.J['cabeca'][1] - .075, b.J['tronco'][1] + .40); ab = aberto(w[0], w[1], y0, yt); J = b.J; c.corte = lambda p, q: np.maximum(np.maximum(np.maximum(y0 - p[:, 1], p[:, 1] - yt), ab(p, q)), np.where(p[:, 1] > J['om'][1] - .10, q[:, 0] - J['om'][0] * 1.02, -1.)); return c
def saia_peso(b, y0, y1): # pano solto: metade segue as pernas
    def f(P, R): t = .75 * sm(y0, y1, P[:, 1]); e = sm(-.05, .05, P[:, 0]); R = R * 0; R[:, OI['bacia']] = 1 - t; R[:, OI['quE']] = t * e; R[:, OI['quD']] = t * (1 - e); return R
    return f

def onca(): # Bento, faroleiro: onça-pintada de casacão
    b = Boneco('bento', alt=1.03, cab=1.14, larg=1.16, barriga=1.16, grosso=1.1, pesc=-.045); b.tronco(b.pele); b.pescoco(.078)
    b.cab((0, .165, .005), (.125, .118, .125)); b.cab((0, .20, .055), (.092, .062, .07)); b.cab((.078, .125, .045), (.06, .058, .062), sim=True); b.cab((0, .135, .115), (.052, .045, .06), k=.045); b.cab((.03, .108, .142), (.042, .036, .042), sim=True, k=.022); b.cab((0, .066, .118), (.044, .034, .046), k=.03)
    b.cab((.052, .222, .092), (.038, .016, .024), (.2, .3, -.18), sim=True, k=.03); b.cabc((0, .20, .105), (0, .15, .155), .03, .024, k=.035)
    b.cab((.088, .275, -.005), (.046, .05, .022), (-.15, .25, -.35), sim=True, k=.025, osso='or'); b.cab((.092, .282, .018), (.03, .034, .018), (-.15, .25, -.35), sim=True, k=.012, op='-', osso='or'); b.orelha = b.H(.078, .235, -.005)
    b.olho((.056, .178, .098), .034, '#d99a1e', giro_y=.36, giro_x=-.03, abre=(.98, .72), palp='#b9772f', incl=-.12, tam=.86)
    b.mao(t=1.2); b.braco(b.pele); b.cauda([(0, -.02, -.10), (0, -.12, -.24), (.03, -.36, -.30), (.10, -.52, -.42), (.12, -.44, -.56)], [.032, .03, .03, .032, .024])
    n = b.nova('nariz', '#7a3a34', k=.012, metal=.35); n.poe(elip(b.H(0, .143, .176), b.Hr(.024, .0145, .014)), 'cabeca'); n.poe(cone(b.H(0, .137, .182), b.H(0, .118, .180), .0085 * b.hs, .004 * b.hs), 'cabeca'); n.poe(elip(b.H(.013, .139, .188), b.Hr(.0055, .004, .006)), 'cabeca', True, '-', k=.004)
    b.bocas([(0, .108, .182), (.016, .096, .178), (.04, .094, .162), (.062, .104, .13), (.074, .116, .10)])
    def rosto(t, c):
        h = t.hq; c = pinta(c, '#fbf1dd', bolha(h, (.03, .10, .15), (.05, .042, .06))); c = pinta(c, '#fbf1dd', bolha(h, (0, .06, .11), (.08, .045, .07))); c = pinta(c, '#fbf1dd', .9 * bolha(h, (.055, .214, .105), (.03, .014, .05))); c = pinta(c, '#f7e6c6', .8 * bolha(h, (.095, .10, .05), (.03, .04, .06))); c = pinta(c, '#f0c9b0', bolha(h, (.092, .28, .02), (.026, .03, .02)))
        return pinta(c, '#1c1210', .9 * (h[:, 1] > .25) * sm(-.004, -.014, h[:, 2]) * bolha(h, (.09, .285, -.02), (.05, .05, .03)))
    def rosetas(t, c):
        cabeca = t.h[:, 1] > .0; f = np.where(cabeca, 27., 19.); d1, d2, q = _cel((t.p * f[:, None]).astype(F)).T; r = d1 + .16 * (rui(t.p, 60.) - .5); anel = sm(.20, .25, r) * sm(.47, .40, r) * sm(.30, .42, rui(t.p + 11, 34.) + .1); ponto = sm(.26, .2, r); claro = c[:, 0] * .3 + c[:, 1] * .6 + c[:, 2] * .1 > .72
        mao = (t.q - t.b.J['pu']) @ t.b.db > -.06; k = np.where(cabeca, ponto * (q > .25), np.where(mao & (t.q[:, 0] > t.b.J['co'][0]), .8 * sm(.3, .22, _cel((t.p * 44).astype(F))[:, 0]), anel)); k = k * np.where(cabeca & (t.h[:, 2] > .07) & (t.hq[:, 0] < .035) & (t.h[:, 1] < .2), 0, 1) * np.where(claro & (t.h[:, 2] > .09), 0, 1); c = pinta(c, '#a8621f', np.where(cabeca, 0, .55 * sm(.36, .26, r))); c = pinta(c, '#21130e', k * .95)
        g = np.zeros(len(t.p)); 
        for i in range(3): g = np.maximum(g, bolha(t.hq, (.045 + .012 * i, .112 - .009 * i + 0 * i, .168 - .012 * i), (.0035, .0035, .012), .5))
        return pinta(c, '#21130e', g)
    b.pele.cor = pelagem('#e0a04a', '#fbeed8', rosto, None, rosetas, forca=.13); b.pele.relevo = pelo_relevo()
    calca(b, '#2b3038', .8, fivela=OURO); b.bota('#3a241a', .30, dobrao='#5a3a26', fivela=OURO)
    camisa(b, '#efe6d2', manga=.4, gola=.04)
    # casaco comprido, gola alta e dragonas
    azul = lambda t: L('#1b3a63')[None] * (.82 + .36 * fbm(t.p, 11., 3))[:, None]; J = b.J; yb = J['bacia'][1]; c = b.nova('casaco', azul, k=.05, relevo=tecido, dobra=.009, debrum=(OURO, .013, 1.)); b.tronco(c, .03); b.braco(c, .021, .97); c.poe(saia(yb + .06, yb - .40, (.19, .15), (.285, .225), (0, -.01), 9, .05, .7), 'bacia', k=.05)
    ab = aberto(.12, .035, yb - .38, yb + .10); ab2 = aberto(.03, .075, yb + .08, J['cabeca'][1] - .09); e = J['pu'] - b.db * .012; fz = b.db; c.corte = lambda p, q: np.maximum.reduce([yb - .37 - p[:, 1], p[:, 1] - J['cabeca'][1] + .055, np.where(p[:, 1] < yb + .09, ab(p, q), ab2(p, q)), np.where((q[:, 0] > J['om'][0] + .03) & (p[:, 1] > yb - .02 * 0 + .02), (q - e) @ fz, -1.)]); sp = saia_peso(b, yb + .02, yb - .35)
    def pc(P, R): k = (P[:, 1] < yb + .04) & (np.abs(P[:, 0]) < .27); R2 = sp(P, R); return np.where(k[:, None], R2, R)
    c.peso = pc
    g = b.nova('gola', '#24497a', k=.02, relevo=tecido, debrum=(OURO, .008, 1.)); g.poe(torno([(.082, -.02), (.094, .03), (.118, .055)], J['cabeca'] + A3(0, -.055, .0), (1.05, 1.), (-.18, 0, 0), .009), 'tronco'); g.corte = lambda p, q: np.minimum(.045 - q[:, 0], p[:, 2] - .03)
    d = b.nova('dragona', OURO, metal=1., relevo=lambda p, b: .003 * np.abs(np.sin(np.arctan2(p[:, 2], np.abs(p[:, 0]) - J['om'][0]) * 14))); d.poe(elip(J['om'] + A3(.022, .068, 0), (.072, .017, .064), (0, 0, -.42)), 'om', True)
    bt = b.nova('botao', OURO, metal=1.)
    for i in range(3): y = yb + .13 + i * .085; bt.poe(elip((.082 + .012 * i, y, frente(b, c, y, .082 + .012 * i) + .002), (.013, .013, .007)), 'tronco', True)
    f = b.nova('faixa', '#a8322c', k=.05, relevo=tecido, dobra=.006); b.tronco(f, .05); f.corte = lambda p, q: np.abs(p[:, 1] - yb - .055) - .032; fv = b.nova('fivela2', OURO, metal=1.); fv.poe(disco((0, yb + .055, frente(b, f, yb + .055) + .003), .03, .007, .004, (1.57, 0, 0)), 'bacia')
    # quepe
    q = b.nova('quepe', '#1b3a63', k=.02, relevo=tecido); g_ = (-.16, 0, 0); q.poe(disco(b.H(0, .288, -.01), (.108 * b.hs, .112 * b.hs), .028, .012, g_), 'cabeca'); q.poe(disco(b.H(0, .325, -.006), (.135 * b.hs, .14 * b.hs), .018, .015, (-.24, 0, 0)), 'cabeca', k=.02)
    q = b.nova('faixaq', OURO, metal=1.); q.poe(toro(b.H(0, .278, -.008), (.109 * b.hs, .113 * b.hs), .006, g_, (1, 1.8)), 'cabeca'); q.poe(disco(b.H(0, .306, .106), .021, .006, .004, (1.45, 0, 0)), 'cabeca'); q = b.nova('aba', '#15181d', metal=.3); q.poe(elip(b.H(0, .262, .10), b.Hr(.098, .008, .062), (.32, 0, 0)), 'cabeca')
    return b

# ---- enfeites
def oculos(b, c, r, cor=OURO, metal=1., lente=None, gy=.2, esp=.0052):
    z = b.nova('oculos', cor, k=.004, metal=metal); C = b.H(*c); z.poe(toro(C, r * b.hs, esp * b.hs, (1.5708, gy, 0)), 'cabeca', True); z.poe(cone(C - A3(r * b.hs * .94, -.006, -.004), A3(0, C[1] + .012, C[2] + .008), .0042, .0042), 'cabeca', True); z.poe(cone(C + A3(r * b.hs * .96, .006, -.008), C + A3(r * b.hs * .96 + .03, .014, -.12) * 1., .0042, .0038), 'cabeca', True); return z
def chapeu(b, aba=.235, y=.262, copa=(.118, .078, .122), cor='#dcbf7c', fita='#1d6fb8', incl=-.12, z=-.005):
    p1 = lambda t: L(cor)[None] * (.8 + .3 * rui(t.p, 60., 200., 60.) + .12 * np.sin(np.hypot(t.p[:, 0], t.p[:, 2]) * 480))[:, None]; h = b.nova('chapeu', p1, k=.03, relevo=palha); g = (incl, 0, 0); R = aba * b.hs; o = b.H(0, y, z)
    f = disco(o, (R, R * .96), .009, .007, g); f2 = lambda p: f(p + np.stack([0 * p[:, 0], -.05 * ((p[:, 0] - o[0]) / R) ** 2 * R * 1.6 + .018 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 3), 0 * p[:, 0]], 1).astype(F)); f2.lim = (o, R * 1.15); h.poe(f2, 'cabeca'); h.poe(elip(b.H(0, y + .022, z), b.Hr(*copa), g), 'cabeca', k=.02); h.poe(elip(b.H(0, y + .022 + copa[1] * 1.08, z), b.Hr(.03, .026, .085), g), 'cabeca', op='-', k=.03)
    n = giro(*g) @ A3(0, 1, 0); h.corte = lambda p, q: -((p - o) @ n) - .011
    if fita: a = b.nova('fita', fita, k=.02, relevo=tecido); a.poe(elip(b.H(0, y + .022, z), b.Hr(copa[0] + .006, copa[1] + .004, copa[2] + .006), g), 'cabeca'); a.corte = lambda p, q: np.abs((p - o) @ n - .026 * b.hs) - .017 * b.hs
    return h
def lenco(b, cor, R=.088, r=.026, no=True, y=-.045, atras=False, cor2=None):
    c = b.nova('lenco', pano(cor) if isinstance(cor, str) else cor, k=.02, relevo=tecido, dobra=.012); o = b.J['cabeca'] + A3(0, y, .004); c.poe(toro(o, (R, R * .95), r, (.2, 0, 0), (1, 1.35)), 'tronco')
    if no: z = -1 if atras else 1; a = o + A3(.03, -.02, z * R * 1.02 + .006); c.poe(elip(a, (.024, .022, .02)), 'tronco'); c.poe(cadeia([a, a + A3(.02, -.07, z * .018), a + A3(.012, -.15, z * .012)], [.016, .024, .02]), 'tronco'); c.poe(cadeia([a, a + A3(-.035, -.06, z * .02), a + A3(-.05, -.115, z * .016)], [.014, .021, .016]), 'tronco')
    return c
def faixa_diagonal(b, cor, t=.03, larg=.016, lado=1, **o): # alça de bolsa atravessada
    c = b.nova('alca', cor, k=.05, relevo=couro, **o); b.tronco(c, t); J = b.J; n = A3(lado * .62, .78, 0); n /= np.linalg.norm(n); m = J['tronco'] + A3(0, .25, 0); c.corte = lambda p, q: np.maximum(np.abs((p - m) @ n) - larg, p[:, 1] - J['cabeca'][1] + .06); return c
def bolsa(b, cor='#6b4428', lado=1, y=None, t=(.075, .062, .032), aba='#553420'):
    yy = b.J['bacia'][1] - .06 if y is None else y; x = lado * (.175 * b.larg + .035); c = b.nova('bolsa', cor, k=.01, relevo=couro); c.poe(caixa((x, yy, .02), (t[2], t[1], t[0]), .018, (0, 0, lado * -.12)), 'bacia'); a = b.nova('aba', aba, k=.01, relevo=couro); a.poe(caixa((x + lado * .008, yy + .03, .02), (t[2] + .004, t[1] * .62, t[0] + .006), .016, (0, 0, lado * -.12)), 'bacia'); f = b.nova('fecho', OURO, metal=1.); f.poe(caixa((x + lado * (t[2] + .012), yy + .0, .02), (.008, .014, .012), .004, (0, 0, lado * -.12)), 'bacia'); return c
def vestido(b, cor, barra, y1=.16, r1=(.30, .27), t=.02, pregas=11, fundo=.055, manga=.4, faixas=None, bufante=0., gola=.05, curva_=.75):
    J = b.J; yb = J['bacia'][1]; yt = max(J['cabeca'][1] - gola, J['tronco'][1] + .447); w, bg = b.larg, b.barriga; base = L(cor)
    def tinta(t_):
        c = np.repeat(base[None], len(t_.p), 0) * (.86 + .28 * fbm(t_.p, 11., 3))[:, None]; y = t_.p[:, 1]
        if faixas: faixas(t_, c, y - y1)
        return c
    c = b.nova('vestido', tinta, k=.05, relevo=tecido, dobra=.005, debrum=(barra, .012, 0.)); b.tronco(c, t, baixo=False); b.braco(c, t + bufante, manga); c.poe(saia(yb + .10, y1, (.128 * w * (.5 + .5 * bg) + t, .10 * bg + t), r1, (0, .012), pregas, fundo, curva_), 'bacia', k=.06); e = J['om'] + (J['co'] - J['om']) * manga * 2
    c.corte = lambda p, q: np.maximum.reduce([y1 + .004 - p[:, 1], p[:, 1] - yt, np.where((q[:, 0] > J['om'][0] + .36 * (J['om'][1] - p[:, 1])) & (p[:, 1] > yb + .1), (q - e) @ b.db, -1.)]); sp = saia_peso(b, yb + .02, y1)
    def pc(P, R): k = P[:, 1] < yb + .09; return np.where(k[:, None], sp(P, R), R)
    c.peso = pc; return c
def avental(b, v, cor='#f3ead8', y1=.34, larg=.6, debrum=('#d9c7a4', .01, 0.), t=.012, peito=.11, bordado=None): # pano por cima do vestido v
    J = b.J; yb = J['bacia'][1]; tx = lambda t_: (lambda c: bordado(t_, c) if bordado else c)(np.repeat(L(cor)[None], len(t_.p), 0) * (.9 + .16 * fbm(t_.p, 12., 3))[:, None]); a = b.nova('avental', tx, k=v.k, relevo=tecido, dobra=.005, debrum=debrum)
    for f, o, sim, op, k in v.f: a.f.append(((lambda f: (lambda p: f(p) - t))(f), o, sim, op, k)); a.f[-1][0].lim = (f.lim[0], f.lim[1] + t)
    a.corte = lambda p, q: np.maximum.reduce([y1 - p[:, 1], p[:, 1] - J['tronco'][1] - .30, -p[:, 2] + .005, q[:, 0] - np.where(p[:, 1] < yb + .09, larg * np.maximum(p[:, 2], .02) + .10, peito)]); a.peso = v.peso
    n = b.nova('laco', cor, k=.05, relevo=tecido); 
    for f, o, sim, op, k in v.f: n.f.append(((lambda f: (lambda p: f(p) - t * 1.15))(f), o, sim, op, k)); n.f[-1][0].lim = (f.lim[0], f.lim[1] + t)
    n.corte = lambda p, q: np.abs(p[:, 1] - yb - .10) - .015; return a
def poncho(b, cor, desenho, y1=.36, r1=(.40, .26), gola='#e8d9b4', debrum=(OURO, .014, .8)):
    J = b.J; yt = J['cabeca'][1] - .035; yh = J['om'][1] - y1; tx = lambda t_: desenho(t_, np.repeat(L(cor)[None], len(t_.p), 0) * (.84 + .3 * fbm(t_.p, 10., 3))[:, None], t_.p[:, 1] - yh); c = b.nova('poncho', tx, k=.03, relevo=tecido, dobra=.006, debrum=debrum); c.poe(saia(yt, yh, (.075, .075), r1, (0, .008), 7, .05, .46), 'tronco'); c.poe(saia(yt - .05, yh - .05, (.0, .0), (r1[0] * .9, r1[1] * .9), (0, .008), 7, .05, .46), 'tronco', op='-', k=.002) if False else None
    c.corte = lambda p, q: yh + .05 * (q[:, 0] / r1[0]) ** 2 - p[:, 1]
    def pc(P, R): k = .92 * sm(.13, .27, np.abs(P[:, 0])); e = P[:, 0] > 0; R = R * 0; R[:, OI['omE']] = k * e; R[:, OI['omD']] = k * ~e; d = .35 * sm(yh + .14, yh, P[:, 1]) * (1 - k); R[:, OI['bacia']] = d; R[:, OI['tronco']] = 1 - k - d; return R
    c.peso = pc; g = b.nova('golap', gola, k=.02, relevo=tecido); g.poe(toro((0, yt - .004, .004), .082, .021, (.15, 0, 0), (1, 1.4)), 'tronco'); return c
def tufos(b, lista, cor=None, osso='cabeca', k=.028, sim=True, em=None): # mechas: (base, ponta, raio)
    for a, p, r in lista: b.cabc(a, p, r, .005, sim=sim, k=k, osso=osso, em=em)
def ao_longo(b, p): # 0..1 ao longo do rabo
    P = b.raboP; return ((p[:, None] - P[None]) ** 2).sum(2).argmin(1) / (len(P) - 1)
def eh_rabo(b, t): return (np.sqrt(((t.p[:, None] - b.raboP[None]) ** 2).sum(2).min(1)) < .16) & (t.p[:, 2] < -.1)
def punho(b, cor='#5a3826', t=.012, a0=.45, debrum=(OURO, .007, 1.)): # braçadeira de couro
    J = b.J; c = b.nova('punho', cor, relevo=couro, debrum=debrum); b.braco(c, t, .97); a, e = J['co'] + (J['pu'] - J['co']) * a0, J['pu'] - b.db * .008; c.corte = lambda p, q: np.maximum(np.maximum((a - q) @ b.db, (q - e) @ b.db), .1 - q[:, 0]); return c
def plumagem(base, claro, rosto, barriga=None, t=.03, escuro=.72):
    def f(o):
        h = penas(o.p * A3(1, 1, 1), t * np.where(o.h[:, 1] > 0, .72, 1.)); c = L(base)[None] * (.86 + .28 * fbm(o.p, 9., 3))[:, None]; c = c * mix(escuro, 1., h)[:, None]; c = pinta(c, claro, sm(.7, .95, h) * .5)
        if barriga: c = pinta(c, barriga, sm(.0, .05, o.p[:, 2]) * sm(.11, .06, o.q[:, 0]) * sm(.05, .0, o.h[:, 1]))
        return rosto(o, c) * (.9 + .2 * fios(o.p, larg=.005, comp=.02))[:, None]
    return f
def penas_relevo(t=.03): return lambda p, b: .0032 * penas(p, t * np.where(p[:, 1] > b.J['cabeca'][1], .72, 1.)) + .0006 * fios(p, larg=.005, comp=.02)
def estampa(txt, y, alt=.13, z0=.0): # número ou desenho no peito
    from PIL import ImageFont, ImageDraw
    ft = ImageFont.load_default(200); im = Image.new('L', (400, 260), 0); ImageDraw.Draw(im).text((200, 130), txt, 255, font=ft, anchor='mm', stroke_width=8, stroke_fill=255); M = np.asarray(im, F) / 255
    def f(t, c, cor): u = (t.p[:, 0] / alt * 200 + 200).astype(int); v = (130 - (t.p[:, 1] - y) / alt * 200).astype(int); k = (u >= 0) & (u < 400) & (v >= 0) & (v < 260) & (t.p[:, 2] > z0); g = np.zeros(len(u), F); g[k] = M[v[k], u[k]]; return pinta(c, cor, g)
    return f

# ---- elenco
def lontra(): # Seu Tião, pescador
    b = Boneco('tiao', alt=1.0, cab=1.16, larg=1.1, barriga=1.2, grosso=1.06, pesc=-.05); b.tronco(b.pele); b.pescoco(.092); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .155, 0), (.128, .105, .122)); b.cab((0, .12, .05), (.108, .066, .08)); b.cab((0, .122, .118), (.058, .044, .05)); b.cab((.036, .102, .14), (.044, .036, .038), sim=True, k=.02); b.cab((0, .066, .112), (.05, .03, .045)); b.cab((.055, .218, .095), (.034, .014, .02), (.1, .4, .1), sim=True)
    b.cab((.122, .20, -.015), (.028, .03, .014), (0, .5, 0), sim=True, k=.015, osso='or'); b.cab((.128, .20, .0), (.016, .018, .01), (0, .5, 0), sim=True, k=.008, op='-', osso='or'); b.orelha = b.H(.115, .19, -.015); b.olho((.062, .178, .096), .029, '#5a3418', giro_y=.42, abre=(.98, .74), palp='#5f412c', tam=.95)
    tufos(b, [((.02, .055, .125), (.022, -.03, .135), .026), ((.05, .06, .10), (.062, -.012, .10), .026), ((.08, .075, .07), (.10, .01, .06), .026)]); tufos(b, [((0, .05, .13), (0, -.045, .14), .024)], sim=False)
    n = b.nova('nariz', '#1d1512', k=.01, metal=.4); n.poe(elip(b.H(0, .146, .165), b.Hr(.03, .018, .014)), 'cabeca'); n.poe(elip(b.H(.015, .143, .179), b.Hr(.006, .005, .006)), 'cabeca', True, '-', k=.004); b.bocas([(0, .097, .178), (.02, .083, .172), (.046, .084, .155), (.068, .10, .125)])
    def rosto(t, c): h = t.hq; c = pinta(c, '#e6d6b8', bolha(h, (0, .09, .12), (.095, .045, .085), .3)); c = pinta(c, '#efe6d6', sm(.075, .03, h[:, 1]) * sm(.02, .07, h[:, 2]) * (h[:, 1] > -.1)); c = pinta(c, '#e9dcc4', .8 * bolha(h, (.055, .222, .11), (.034, .012, .05))); return pinta(c, '#4a3222', .8 * bolha(h, (.13, .20, 0), (.018, .02, .012)))
    b.pele.cor = pelagem('#70492f', '#d9c3a0', rosto, '#5a3a26', foco=(0, .12, .19)); b.pele.relevo = pelo_relevo((0, .12, .19)); b.cauda([(0, .0, -.09), (0, -.17, -.25), (.02, -.36, -.38), (.05, -.50, -.56)], [.085, .068, .048, .018]); b.mao(t=1.18); b.pata(t=1.12)
    calca(b, '#35506a', .68); z = b.nova('barra', '#4d6b87', k=.03, relevo=tecido); b.pernas(z, .021, .72); y = mix(b.J['jo'][1], b.J['to'][1], .38); z.corte = lambda p, q: np.abs(p[:, 1] - y) - .022
    camisa(b, listras('#f1e9d6', '#1f66ab', 95.), manga=.42, gola=.045); c = colete(b, '#6b4428', debrum=('#c79a5a', .009, 0.)); lenco(b, '#b8322c', R=.102); chapeu(b, y=.258, copa=(.128, .075, .13), aba=.25, fita='#1d6fb8'); faixa_diagonal(b, '#3a2418', .036, .013, -1); bolsa(b, '#7a5a34', -1); return b

def mico(): # Nina, voa de pipa
    b = Boneco('nina', alt=.76, cab=1.42, larg=.92, perna=.92, grosso=.92, pesc=-.055); b.tronco(b.pele); b.pescoco(.06); b.braco(b.pele); b.pernas(b.pele); r = sorte(4)
    b.cab((0, .16, -.01), (.108, .11, .10)); b.cab((0, .135, .06), (.072, .075, .05)); b.cab((0, .102, .10), (.04, .032, .032)); b.cab((.03, .195, .082), (.034, .013, .022), (0, .3, .1), sim=True, k=.02); b.cab((.048, .108, .07), (.034, .03, .03), sim=True, k=.02)
    for z, n, c in ((.02, 7, .165), (-.03, 7, .20), (-.075, 6, .185)):
        for i in range(n):
            a = mix(.0, 2.8, (i + .5 * (z == -.03)) / (n - 1)) + (r() - .5) * .10; k = c * (.95 + .12 * r()); g = lambda R_, dz, da=0.: b.H(np.sin(a + da) * R_, .152 + np.cos(a + da) * R_, z + dz)
            b.pele.poe(cadeia([g(.07, 0), g(k * .74, -.018, .05), g(k, -.052, .16)], [.05 * b.hs, .037 * b.hs, .008 * b.hs]), 'cabeca', True, k=.03)
    b.olho((.044, .158, .086), .031, '#8a4a1c', giro_y=.26, abre=(1., .86), palp='#8f5f50', tam=1.02); n = b.nova('nariz', '#6e4238', k=.01, metal=.12); n.poe(elip(b.H(0, .123, .122), b.Hr(.017, .011, .011)), 'cabeca'); n.poe(elip(b.H(.0095, .120, .131), b.Hr(.005, .004, .005)), 'cabeca', True, '-', k=.003); b.bocas([(0, .092, .134), (.018, .085, .128), (.038, .092, .108), (.048, .102, .09)])
    def rosto(t, c): h = t.hq; d = np.hypot(h[:, 0] * 1.05, h[:, 1] - .155); c = pinta(c, '#ffb350', sm(.12, .18, d) * .75); c = pinta(c, '#a8431a', .55 * sm(.10, .075, d)); k = bolha(h, (0, .142, .11), (.074, .076, .075), .2); c = pinta(c, '#c48f78', k); c = pinta(c, '#ecc3a8', bolha(h, (0, .10, .13), (.036, .026, .04), .4)); return pinta(c, '#e08a70', .5 * bolha(h, (.055, .115, .09), (.02, .016, .04)))
    b.pele.cor = pelagem('#e07a22', '#f2a04c', rosto, '#c8601c', foco=(0, .13, .10), forca=.16); b.pele.relevo = pelo_relevo((0, .13, .10), .0034); b.mao(t=1.1); b.cauda([(0, .0, -.08), (0, -.14, -.24), (.03, -.36, -.30), (.05, -.42, -.52), (.02, -.24, -.64)], [.022, .021, .022, .028, .012])
    est = lambda t, c, h: c.__setitem__(slice(None), pinta(c, '#fff2d6', sm(.012, 0, np.abs(h - .055) - .010) + sm(.01, 0, np.abs(h - .09) - .003))); v = vestido(b, '#1fa098', '#f3b53a', y1=.40, r1=(.27, .24), manga=.42, bufante=.012, faixas=est, pregas=9); calca(b, '#7a4a2c', .56, cinto=None); b.bota('#a83a58', .24, dobrao='#f0dcc0', fivela=OURO)
    c = b.nova('cintov', '#6b4428', k=.05, relevo=couro, debrum=('#c79a5a', .006, 0.)); b.tronco(c, .034); y = b.J['bacia'][1] + .10; c.corte = lambda p, q: np.abs(p[:, 1] - y) - .024; f = b.nova('fivela', OURO, metal=1.); f.poe(disco((0, y, frente(b, c, y) + .003), .026, .006, .004, (1.57, 0, 0)), 'bacia'); lenco(b, listras('#d8432f', '#fff2d6', 130., .5), R=.082, atras=True)
    s = b.nova('tira', '#4a2f1e', k=.01, relevo=couro); s.poe(toro(b.H(0, .235, -.005), (.118 * b.hs, .108 * b.hs), .010, (.12, 0, 0), (1, 2.)), 'cabeca'); o = b.nova('aro', '#c79a4a', k=.008, metal=1.); o.poe(toro(b.H(.043, .243, .098), .037 * b.hs, .0095 * b.hs, (1.25, .3, 0)), 'cabeca', True); o.poe(cone(b.H(0, .246, .112), b.H(.012, .246, .112), .009, .009), 'cabeca', True); l = b.nova('vidro', '#49c3d6', metal=.8); l.poe(elip(b.H(.043, .243, .098), b.Hr(.036, .036, .016), (-.32, .3, 0)), 'cabeca', True); punho(b, '#6b4428', .012, .55); return b

def coruja(): # Dona Zefa
    b = Boneco('zefa', alt=.93, cab=1.32, larg=1.08, barriga=1.32, perna=.92, pesc=-.085); b.tronco(b.pele); b.pescoco(.095); b.braco(b.pele, .004); b.pernas(b.pele)
    b.cab((0, .15, -.005), (.14, .128, .122)); b.cab((.052, .152, .072), (.068, .074, .044), (0, .3, 0), sim=True, k=.018); b.cab((0, .20, .09), (.022, .04, .03), k=.02); b.cabc((.012, .185, .115), (.085, .245, .075), .016, .012, sim=True, k=.012); b.cabc((.085, .245, .02), (.128, .318, -.015), .034, .006, sim=True, k=.03, osso='or'); b.cabc((.07, .25, -.01), (.10, .30, -.05), .03, .006, sim=True, k=.03, osso='or'); b.orelha = b.H(.09, .24, .0)
    b.olho((.056, .158, .092), .040, '#f0a81c', giro_y=.24, abre=(1., .92), palp='#a8937a', tam=1.06); k = b.nova('bico', '#d9a23c', k=.012, metal=.25); k.poe(cadeia([b.H(0, .158, .115), b.H(0, .136, .148), b.H(0, .108, .150), b.H(0, .094, .138)], [.013 * b.hs, .0165 * b.hs, .011 * b.hs, .004 * b.hs]), 'cabeca'); k.poe(cone(b.H(0, .112, .118), b.H(0, .098, .130), .012 * b.hs, .006 * b.hs), 'mand', k=.002); b.queixo = b.H(0, .118, .09)
    def rosto(t, c):
        h = t.hq; d = np.hypot((h[:, 0] - .054) * 1.02, h[:, 1] - .152); fr = sm(.02, .06, h[:, 2]); a = np.arctan2(h[:, 1] - .152, h[:, 0] - .054); disco_ = fr * sm(.080, .070, d); c = pinta(c, '#f1e4cb', disco_); c = pinta(c, '#b89468', disco_ * .5 * sm(.4, .8, rui(np.stack([a * 9, d * 0, d * 0], 1).astype(F), 1.)) * sm(.03, .06, d)); c = pinta(c, '#4a3524', fr * sm(.071, .078, d) * sm(.10, .088, d)); c = pinta(c, '#fbf3e2', fr * bolha(h, (0, .19, .12), (.018, .05, .06))); c = pinta(c, '#f4ead6', .9 * bolha(h, (.05, .215, .1), (.045, .012, .05)))
        q = cel(t.p, 30.); return pinta(c, '#efe4d0', (1 - disco_) * sm(.24, .18, q[0]) * (q[2] > .45) * .8)
    b.pele.cor = plumagem('#8c7763', '#c9b59a', rosto, '#e9dcc4'); b.pele.relevo = penas_relevo(); b.mao(t=1.18); b.bota('#4a2f22', .22, dobrao=None, fivela=OURO); b.cauda([(0, .02, -.1), (0, -.08, -.22), (0, -.2, -.30)], [.05, .045, .012])
    def est(t, c, h): z = np.abs(((np.arctan2(t.p[:, 0], t.p[:, 2]) * 14 / 6.283 * 2) % 1) - .5) * 2; c[:] = pinta(c, OURO, sm(.006, 0, np.abs(h - .055 - z * .028) - .004) + sm(.005, 0, np.abs(h - .032) - .0035) + sm(.005, 0, np.abs(h - .108) - .0035))
    v = vestido(b, '#64408e', OURO, y1=.115, r1=(.315, .30), manga=.46, faixas=est, pregas=13); flor = lambda t, c: pinta(pinta(c, '#c2477f', sm(.3, .2, cel(t.p, 17.)[0]) * (cel(t.p, 17.)[2] > .5) * (t.p[:, 1] < .62)), OURO, sm(.12, .08, cel(t.p, 17.)[0]) * (cel(t.p, 17.)[2] > .5) * (t.p[:, 1] < .62)); avental(b, v, y1=.27, bordado=flor)
    x = b.nova('xale', lambda t: pinta(L('#c9b3dd')[None] * (.85 + .3 * fbm(t.p, 13., 3))[:, None], '#8f6fb5', .8 * sm(.1, .3, np.sin(t.p[:, 1] * 150) * np.sin(np.arctan2(t.p[:, 0], t.p[:, 2]) * 22))), k=.05, relevo=lambda p, b: .002 * np.abs(np.sin(p[:, 1] * 160)) + .001 * rui(p, 120.), dobra=.008, debrum=('#f1e6f7', .012, 0.)); b.tronco(x, .038, baixo=False); b.braco(x, .03, .3); J = b.J; ab = aberto(.16, .02, J['tronco'][1] + .16, J['cabeca'][1] - .04); x.corte = lambda p, q: np.maximum.reduce([J['tronco'][1] + .22 - .12 * sm(.05, .16, q[:, 0]) - .1 * (p[:, 2] < 0) - p[:, 1], p[:, 1] - J['cabeca'][1] + .03, ab(p, q), np.where(q[:, 0] > J['om'][0], (q - J['om'] - b.db * .14) @ b.db, -1.)]); g = b.nova('broche', OURO, metal=1.); y = J['cabeca'][1] - .075; g.poe(disco((0, y, frente(b, x, y - .02, .03) + .006), .024, .007, .005, (1.35, 0, 0)), 'tronco'); g = b.nova('pedra', '#b8243c', metal=.6); g.poe(elip((0, y, frente(b, x, y - .02, .03) + .012), (.013, .013, .009)), 'tronco')
    oculos(b, (.056, .158, .136), .046, gy=.22); return b

def raposa(id, macho=False):
    b = Boneco(id, alt=1.03 if macho else 1.0, cab=1.12, larg=1.06 if macho else .95, barriga=.95, perna=1.03, grosso=1.0 if macho else .93, pesc=-.035); b.tronco(b.pele); b.pescoco(.07); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .165, -.005), (.106, .098, .108)); b.cab((.066, .125, .03), (.052, .054, .055), sim=True); b.cabc((0, .140, .07), (0, .112, .195), .054, .026, k=.045); b.cabc((0, .092, .06), (0, .086, .168), .036, .017, k=.014); b.cab((.046, .214, .072), (.032, .013, .022), (.1, .45, -.25), sim=True, k=.02)
    b.cabc((.066, .232, -.012), (.106, .372, -.03), .046, .007, sim=True, k=.022, osso='or'); b.cabc((.074, .246, .024), (.105, .352, .0), .027, .004, sim=True, k=.008, op='-', osso='or'); b.orelha = b.H(.072, .24, -.012); tufos(b, [((.082, .118, .015), (.148, .072, -.025), .034), ((.078, .088, .015), (.118, .02, -.01), .032), ((.088, .15, -.02), (.15, .125, -.06), .03)])
    b.olho((.05, .176, .076), .029, '#d98c24', giro_y=.52, abre=(1.05, .68), palp='#8a7566', incl=-.22, tam=.9); n = b.nova('nariz', '#171212', k=.01, metal=.4); n.poe(elip(b.H(0, .124, .214), b.Hr(.0185, .0145, .013)), 'cabeca'); n.poe(elip(b.H(.0095, .121, .225), b.Hr(.0045, .004, .006)), 'cabeca', True, '-', k=.003); b.bocas([(0, .098, .206), (.012, .098, .196), (.026, .101, .15), (.044, .108, .10), (.06, .124, .07)])
    cinza, ocre = ('#7d746c', '#a5683a') if macho else ('#98918b', '#b97c46')
    def rosto(t, c):
        h = t.hq; c = pinta(c, ocre, .85 * bolha(h, (.09, .30, -.03), (.05, .10, .05)) + .5 * bolha(h, (.07, .15, .02), (.05, .05, .05))); k = bolha(h, (0, .078, .10), (.09, .034, .13), .3); k = np.maximum(k, bolha(h, (.085, .085, .03), (.05, .05, .05), .4)); k = np.maximum(k, bolha(h, (.03, .108, .15), (.03, .022, .06), .4)); c = pinta(c, '#f3ead9', k); c = pinta(c, '#5c4c44', .75 * bolha(h, (0, .165, .15), (.022, .03, .08))); c = pinta(c, '#3a2c28', .8 * sm(.33, .37, h[:, 1])); c = pinta(c, '#e8c9b4', bolha(h, (.092, .30, .012), (.022, .06, .014))); c = pinta(c, '#f3ead9', .8 * bolha(h, (.045, .213, .085), (.022, .009, .03)))
        r = eh_rabo(t.b, t); s = ao_longo(t.b, t.p); return pinta(c, '#2c2422', r * sm(.72, .86, s))
    b.pele.cor = pelagem(cinza, '#efe3cf', rosto, '#4c3c34', foco=(0, .11, .22), forca=.17); b.pele.relevo = pelo_relevo((0, .11, .22), .003); b.mao(t=1.08); b.cauda([(0, .0, -.09), (0, -.10, -.26), (.02, -.30, -.38), (.05, -.50, -.42), (.07, -.68, -.38)], [.035, .072, .092, .078, .008]); return b
def iris():
    b = raposa('iris'); h = b.nova('cabelo', lambda t: L('#dcd6de')[None] * (.72 + .5 * fios(t.p, t.b.H(0, .27, .05), .014, .12))[:, None], k=.018, relevo=lambda p, b: .003 * fios(p, b.H(0, .27, .05), .014, .12))
    for a, p, r in [((0, .25, .045), (.052, .205, .118), .028), ((-.01, .26, .04), (-.035, .215, .112), .024), ((.02, .262, .02), (.082, .215, .06), .026), ((0, .262, -.01), (-.07, .225, .05), .026), ((0, .262, -.03), (.0, .20, -.11), .05), ((.03, .25, -.05), (.05, .13, -.11), .04), ((-.03, .25, -.05), (-.05, .13, -.11), .04)]: b.cabc(a, p, r, .008, em=h)
    for i in range(7): y = .13 - i * .052; h.poe(elip(b.H(.075 + .012 * i, y, -.085 + .028 * i), (.032 - .0018 * i, .034, .028)), 'cabeca' if i < 2 else 'tronco', k=.008)
    f = b.nova('elo', OURO, metal=1.); f.poe(toro(b.H(.147, -.215, .085), .024, .008, (.3, 0, .2), (1, 1.5)), 'tronco'); calca(b, '#5a4638', .9); b.bota('#4a2f20', .34, dobrao='#8a6a48', fivela=OURO); camisa(b, '#e9dcc2', manga=.9); punho(b)
    def zig(t, c, h):
        a = np.arctan2(t.p[:, 0], t.p[:, 2]); z = np.abs((a * 22 / 6.283) % 1 - .5) * 2; c = pinta(c, '#1d5540', sm(.004, 0, np.abs(h - .075) - .045)); c = pinta(c, '#f0c04c', sm(.005, 0, np.abs(h - .058 - z * .034) - .0055)); c = pinta(c, '#f4ead2', sm(.004, 0, np.abs(h - .035) - .004) + sm(.004, 0, np.abs(h - .118) - .004)); c = pinta(c, '#d8643c', sm(.004, 0, np.abs(h - .135) - .006)); lo = np.abs((a * 22 / 6.283 + .5) % 1 - .5) * .09 + np.abs(h - .19); c = pinta(c, '#f0c04c', sm(.028, .024, lo) * sm(.012, .016, lo)); return pinta(c, '#1d5540', sm(.004, 0, np.abs(h - .285) - .02)) if False else pinta(pinta(c, '#1d5540', sm(.004, 0, np.abs(h - .285) - .022)), '#f0c04c', sm(.005, 0, np.abs(h - .285 - (z - .5) * .024) - .0045))
    poncho(b, '#2c7a5a', zig); g = b.nova('broche', OURO, metal=1.); y = b.J['cabeca'][1] - .085; g.poe(disco((0, y, frente(b, b.cam[-3], y) + .004), .023, .007, .005, (1.1, 0, 0)), 'tronco'); bolsa(b, lado=-1); return b
def anisio():
    b = raposa('anisio', True); q = '#a89c90'; h = b.nova('barba', lambda t: L(q)[None] * (.66 + .6 * fios(t.p, t.b.H(0, .12, .12), .006, .05))[:, None], k=.02, relevo=lambda p, b: .0035 * fios(p, b.H(0, .12, .12), .006, .05))
    for a, p, r in [((.012, .078, .15), (.016, -.03, .165), .02), ((.03, .082, .11), (.045, -.05, .125), .028), ((.055, .09, .07), (.082, -.03, .075), .03)]: b.cabc(a, p, r, .006, sim=True, em=h)
    b.cabc((0, .078, .13), (0, -.075, .15), .026, .006, em=h); tufos(b, [((.032, .218, .088), (.07, .232, .078), .013)], em=h); tufos(b, [((.03, .25, -.03), (.06, .12, -.13), .05), ((.0, .26, -.05), (.0, .08, -.15), .05), ((.06, .22, -.04), (.115, .09, -.10), .04)], em=h)
    f = b.nova('faixac', '#a8322c', k=.02, relevo=tecido, dobra=.006); f.poe(elip(b.H(0, .172, -.006), b.Hr(.112, .108, .114)), 'cabeca'); n = giro(-.28, 0, 0) @ A3(0, 1, 0); o = b.H(0, .222, 0); f.corte = lambda p, q: np.abs((p - o) @ n) - .02; f2 = b.nova('noc', '#a8322c', k=.01, relevo=tecido); f2.poe(cadeia([b.H(.02, .19, -.115), b.H(.045, .13, -.15), b.H(.05, .06, -.145)], [.012, .018, .012]), 'cabeca'); f2.poe(cadeia([b.H(.02, .19, -.115), b.H(.0, .12, -.155), b.H(-.015, .07, -.15)], [.012, .016, .01]), 'cabeca')
    rasgo = lambda p: .035 * np.abs(((np.arctan2(p[:, 0], p[:, 2]) * 9 / 6.283) % 1) - .5) * 2 + .02 * rui(p, 30.); c = calca(b, '#3c4656', .66, cinto=None); y = b.J['bacia'][1] + .075; yb = b.J['jo'][1] - .07; c.corte = lambda p, q: np.maximum(p[:, 1] - y, yb + rasgo(q * A3(1, 1, 1) - A3(b.J['jo'][0], 0, 0)) - p[:, 1]); z = b.nova('corda', '#c9ae78', k=.05, relevo=lambda p, b: .003 * np.abs(np.sin((np.arctan2(p[:, 0], p[:, 2]) * 11 + p[:, 1] * 160)))); b.tronco(z, .026); z.corte = lambda p, q: np.abs(p[:, 1] - y + .01) - .014; z2 = b.nova('noco', '#c9ae78', k=.01, relevo=palha); zf = frente(b, z, y - .01); z2.poe(elip((.03, y - .012, zf), (.02, .018, .014)), 'bacia'); z2.poe(cadeia([(.03, y - .02, zf), (.045, y - .10, zf + .012), (.04, y - .16, zf + .01)], [.009, .008, .008]), 'bacia')
    camisa(b, listras('#d9d5c2', '#6f8f8a', 80.), manga=.36, desce=.0); v = colete(b, lambda t: L('#26405e')[None] * (.7 + .55 * fbm(t.p, 9., 4))[:, None], .03, .05, (.05, .10), ('#a8843c', .012, .7), tecido); b.pata(t=1.1); return b

def quati(): # Dora, da vendinha
    b = Boneco('dora', alt=.97, cab=1.18, larg=1.02, barriga=1.2, pesc=-.06); b.tronco(b.pele); b.pescoco(.072); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .165, -.005), (.108, .10, .108)); b.cab((.062, .125, .04), (.05, .05, .055), sim=True); b.pele.poe(cadeia([b.H(0, .142, .07), b.H(0, .122, .15), b.H(0, .128, .205), b.H(0, .150, .245)], [.05 * b.hs, .032 * b.hs, .023 * b.hs, .018 * b.hs]), 'cabeca', k=.04); b.cabc((0, .092, .06), (0, .092, .165), .034, .015, k=.014); b.cab((.046, .212, .075), (.03, .012, .02), (.1, .4, -.1), sim=True, k=.02)
    b.cab((.112, .205, -.02), (.036, .038, .015), (0, .45, 0), sim=True, k=.015, osso='or'); b.cab((.119, .205, -.004), (.024, .026, .012), (0, .45, 0), sim=True, k=.008, op='-', osso='or'); b.orelha = b.H(.10, .195, -.02); b.olho((.05, .176, .078), .0295, '#a8602a', giro_y=.5, abre=(1.02, .76), palp='#e6d3b8', tam=.95, cilio=1)
    n = b.nova('nariz', '#1a1210', k=.01, metal=.4); n.poe(elip(b.H(0, .157, .258), b.Hr(.02, .017, .013)), 'cabeca'); n.poe(elip(b.H(.009, .156, .269), b.Hr(.005, .005, .006)), 'cabeca', True, '-', k=.003); b.bocas([(0, .102, .206), (.012, .101, .19), (.026, .102, .15), (.045, .108, .10), (.062, .124, .07)])
    def rosto(t, c):
        h = t.hq; c = pinta(c, '#4a3026', .85 * bolha(h, (.055, .178, .075), (.05, .036, .06), .3)); c = pinta(c, '#3a2820', .85 * bolha(h, (0, .15, .19), (.034, .035, .075), .3)); c = pinta(c, '#f4e8d4', bolha(h, (.05, .217, .085), (.026, .012, .04), .3)); c = pinta(c, '#f4e8d4', bolha(h, (.066, .143, .085), (.024, .011, .04), .3)); c = pinta(c, '#f1e2ca', bolha(h, (0, .078, .1), (.075, .03, .11), .3)); c = pinta(c, '#f4e8d4', sm(.022, .03, np.hypot(h[:, 0] - .118, h[:, 1] - .205)) * (h[:, 0] > .09) * (h[:, 2] < .03) * sm(.0, .02, h[:, 1] - .19)); s = ao_longo(t.b, t.p); r = eh_rabo(t.b, t) | (t.p[:, 2] < -.2); return pinta(c, '#2f1f1a', r * sm(-.1, .25, np.sin(s * 34.)) * sm(.08, .16, s))
    b.pele.cor = pelagem('#a8633a', '#e9cfa8', rosto, '#4a3026', foco=(0, .13, .25)); b.pele.relevo = pelo_relevo((0, .13, .25)); b.mao(t=1.1); b.cauda([(0, .02, -.1), (0, -.06, -.27), (.02, .10, -.42), (.04, .36, -.44), (.03, .60, -.34)], [.045, .052, .052, .046, .014])
    def est(t, c, h): a = np.arctan2(t.p[:, 0], t.p[:, 2]); c[:] = pinta(c, '#ffd23c', sm(.006, 0, np.abs(h - .05) - .028)); c[:] = pinta(c, '#1f9c98', sm(.12, .08, np.hypot(((a * 16 / 6.283) % 1 - .5) * .9, (h - .05) / .085))); c[:] = pinta(c, '#fff2d6', sm(.004, 0, np.abs(h - .092) - .004))
    v = vestido(b, '#d63a76', '#fff2d6', y1=.20, r1=(.315, .285), manga=.34, bufante=.02, faixas=est, pregas=12); avental(b, v, '#f8edd6', y1=.40, bordado=lambda t, c: pinta(c, '#1f9c98', sm(.004, 0, np.abs(t.p[:, 1] - .46) - .006) + sm(.004, 0, np.abs(t.p[:, 1] - .485) - .003))); b.bota('#5a3626', .20, fivela=OURO)
    l = b.nova('turbante', lambda t: pinta(L('#1f9c98')[None] * (.78 + .4 * dobras(t.p * 1.3))[:, None], '#ffd23c', sm(.16, .12, cel(t.p, 34.)[0]) * (cel(t.p, 34.)[2] > .4)), k=.02, relevo=tecido, dobra=.012); l.poe(elip(b.H(0, .205, -.022), b.Hr(.121, .102, .118), (-.15, 0, 0)), 'cabeca'); n_ = giro(-.42, 0, 0) @ A3(0, 1, 0); o = b.H(0, .218, 0); l.corte = lambda p, q: -((p - o) @ n_); l2 = b.nova('no', '#1f9c98', k=.02, relevo=tecido, dobra=.008); l2.poe(elip(b.H(.02, .292, .06), b.Hr(.03, .026, .026)), 'cabeca'); l2.poe(cadeia([b.H(.02, .295, .06), b.H(.065, .335, .06), b.H(.10, .33, .055)], [.014, .024, .01]), 'cabeca'); l2.poe(cadeia([b.H(.02, .295, .06), b.H(-.015, .345, .06), b.H(-.05, .355, .05)], [.014, .024, .01]), 'cabeca')
    j = b.nova('brinco', OURO, metal=1.); j.poe(toro(b.H(.123, .145, -.01), .022 * b.hs, .0045, (1.57, .5, 0)), 'cabeca', True); c = b.nova('contas', '#ffb52e', k=.0, metal=.5)
    for i in range(12): a = (i - 5.5) * .24; c.poe(elip(b.J['cabeca'] + A3(np.sin(a) * .108, -.075 - .045 * np.cos(a), np.cos(a) * .118 + .012), (.0145,) * 3), 'tronco')
    return b

def preguica(): # Moacir, fotógrafo
    b = Boneco('moacir', alt=1.0, cab=1.2, larg=1.05, braco=1.13, barriga=1.1, perna=.95, pesc=-.05); b.tronco(b.pele); b.pescoco(.085); b.braco(b.pele, .004); b.pernas(b.pele, .004); r = sorte(8)
    b.cab((0, .155, -.005), (.13, .115, .112)); b.cab((0, .145, .055), (.10, .085, .055)); b.cab((0, .112, .10), (.05, .036, .032)); b.cab((.055, .10, .07), (.045, .04, .04), sim=True)
    for i in range(16): a = mix(.0, 2.6, i / 15); R = .10; k = .165 + .02 * r(); z = -.02 - .05 * (i % 2); b.cabc((np.sin(a) * R, .155 + np.cos(a) * R * .92, z), (np.sin(a + .25) * k, .155 + np.cos(a + .25) * k * .95 - .02, z - .03), .034, .006, sim=True, k=.026)
    b.olho((.054, .160, .088), .0275, '#7a4a24', giro_y=.3, abre=(1.05, .62), palp='#6b4a34', tam=.98, incl=.2); b.olhos['sono'] = .24; n = b.nova('nariz', '#2a1c18', k=.01, metal=.35); n.poe(elip(b.H(0, .132, .128), b.Hr(.034, .019, .015)), 'cabeca'); n.poe(elip(b.H(.013, .130, .142), b.Hr(.006, .005, .006)), 'cabeca', True, '-', k=.003); b.bocas([(0, .092, .131), (.026, .086, .126), (.052, .092, .108), (.074, .110, .085)], r=.0034)
    def rosto(t, c):
        h = t.hq; k = bolha(h, (0, .142, .10), (.098, .082, .075), .14); c = pinta(c, '#f0e0c0', k); u, v = h[:, 0], h[:, 1]; li = np.abs((v - .160) + (u - .054) * .75); c = pinta(c, '#5f4030', k * sm(.021, .013, li) * sm(.026, .040, u) * sm(.12, .10, u)); c = pinta(c, '#7a5a42', .85 * k * bolha(h, (.054, .160, .1), (.037, .031, .06), .15)); c = pinta(c, '#8c9a58', (1 - k) * .55 * sm(.5, .66, fbm(t.p, 7., 2))); return c
    b.pele.cor = pelagem('#97805f', '#cbb48e', rosto, None, foco=(0, .15, .12), forca=.2); b.pele.relevo = pelo_relevo((0, .15, .12), .0042); g = b.nova('garra', '#e9dcc0', k=.004, metal=.3); b.mao(t=1.12, garra=g); b.pata(t=1.05, garra=g)
    camisa(b, listras('#e07a24', '#fff0d2', 62.), manga=.42); calca(b, '#8a7a5c', .42, cinto='#4a2f1e'); v = colete(b, pano('#a8996c'), .03, .03, (.05, .075), ('#6f6242', .010, 0.), tecido); y = b.J['tronco'][1]
    p_ = b.nova('bolso', pano('#9a8b60'), k=.006, relevo=tecido); a_ = b.nova('abab', pano('#857748'), k=.006, relevo=tecido)
    for yy in (y + .06, y + .25): z = frente(b, v, yy, .105); p_.poe(caixa((.108, yy, z), (.036, .040, .012), .008, (0, .3, 0)), 'tronco', True); a_.poe(caixa((.109, yy + .028, z + .006), (.039, .014, .012), .006, (0, .3, 0)), 'tronco', True)
    oculos(b, (.055, .160, .128), .038, cor='#c98a34', metal=.9, gy=.24, esp=.0042)
    s = b.nova('alcac', '#2a1d16', k=.02, relevo=couro); zz = frente(b, v, y + .13, .0) + .035; s.poe(cadeia([b.J['cabeca'] + A3(.085, -.045, -.03), b.J['cabeca'] + A3(.10, -.075, .06), (.085, y + .30, frente(b, v, y + .30, .085) + .008), (.05, y + .165, zz)], [.009] * 4), 'tronco', True); m_ = b.nova('maquina', '#2b2926', k=.008, relevo=couro); m_.poe(caixa((0, y + .13, zz), (.062, .040, .026), .010), 'tronco'); m_.poe(caixa((0, y + .175, zz), (.022, .013, .018), .006), 'tronco'); m2 = b.nova('prata', '#c9c4ba', k=.003, metal=1.); m2.poe(disco((0, y + .128, zz + .036), .031, .014, .004, (1.57, 0, 0)), 'tronco'); m2.poe(caixa((0, y + .163, zz), (.063, .007, .027), .003), 'tronco'); m2.poe(disco((.04, y + .176, zz), .008, .008, .003), 'tronco'); m3 = b.nova('lente', '#2f5f8f', metal=1.); m3.poe(elip((0, y + .128, zz + .046), (.022, .022, .010)), 'tronco'); return b

def tatu(): # Dona Cida
    b = Boneco('cida', alt=.94, cab=1.2, larg=1.04, barriga=1.24, perna=.95, pesc=-.06); b.tronco(b.pele); b.pescoco(.072); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .155, -.01), (.10, .095, .102)); b.cab((.055, .12, .035), (.045, .045, .05), sim=True); b.cabc((0, .135, .06), (0, .098, .205), .052, .021, k=.04); b.cabc((0, .092, .05), (0, .076, .165), .034, .014, k=.012)
    b.pele.poe(cadeia([b.H(.055, .235, -.02), b.H(.085, .305, -.035), b.H(.098, .372, -.045)], [.022 * b.hs, .036 * b.hs, .012 * b.hs]), 'or', True, k=.016); b.pele.poe(cadeia([b.H(.063, .255, .012), b.H(.088, .308, .0), b.H(.097, .352, -.014)], [.010 * b.hs, .023 * b.hs, .008 * b.hs]), 'or', True, '-', k=.008); b.orelha = b.H(.058, .235, -.02)
    b.olho((.05, .165, .066), .0265, '#5a3320', giro_y=.55, abre=(1.02, .78), palp='#b88f7c', tam=1.); n = b.nova('nariz', '#b8606a', k=.01, metal=.25); n.poe(elip(b.H(0, .106, .222), b.Hr(.018, .015, .012)), 'cabeca'); n.poe(elip(b.H(.008, .105, .232), b.Hr(.004, .004, .006)), 'cabeca', True, '-', k=.003); b.bocas([(0, .086, .204), (.012, .085, .19), (.026, .09, .15), (.043, .1, .1), (.055, .115, .07)])
    rosto = lambda t, c: pinta(pinta(c, '#eac6b0', bolha(t.hq, (0, .09, .13), (.07, .035, .11), .4)), '#e8a598', .8 * bolha(t.hq, (.088, .31, .0), (.022, .05, .018)))
    b.pele.cor = pelagem('#c79c86', '#ecd2ba', rosto, None, foco=(0, .1, .2), forca=.05); b.pele.relevo = lambda p, b: .0008 * fbm(p, 70., 2) + .001 * np.abs(np.sin(p[:, 1] * 130)) * (p[:, 1] < b.J['cabeca'][1]); placa = lambda p, b: .0045 * sm(.03, .16, cel(p, 52.)[1] - cel(p, 52.)[0])
    corp = lambda t: L('#8a7766')[None] * (.62 + .5 * sm(.02, .16, cel(t.p, 52.)[1] - cel(t.p, 52.)[0]))[:, None] * (.85 + .3 * fbm(t.p, 10., 3))[:, None]; e = b.nova('elmo', corp, k=.02, relevo=placa, debrum=('#b39c84', .010, 0.)); e.poe(elip(b.H(0, .175, -.016), b.Hr(.112, .098, .112), (.1, 0, 0)), 'cabeca'); e.poe(cone(b.H(0, .20, .07), b.H(0, .16, .13), .05 * b.hs, .022 * b.hs), 'cabeca', k=.03); n_ = giro(.55, 0, 0) @ A3(0, 1, 0); o = b.H(0, .185, .05); e.corte = lambda p, q: np.maximum(-((p - o) @ n_), -(np.linalg.norm((q - b.H(.056, .24, -.02)) * A3(1, .7, 1), axis=1) - .034))
    b.mao(t=1.08); an = lambda t, c, h: c.__setitem__(slice(None), pinta(pinta(c, '#d1495b', sm(.006, 0, np.abs(h - .06) - .012) + sm(.006, 0, np.abs(h - .10) - .005)), '#fff2d6', sm(.2, .14, cel(t.p, 22.)[0]) * (h > .13)))
    v = vestido(b, '#efb93a', '#d1495b', y1=.18, r1=(.31, .285), manga=.38, bufante=.014, faixas=an, pregas=11); avental(b, v, '#fbf3e2', y1=.38); b.bota('#6b3f2a', .20, fivela=OURO); lenco(b, '#d8437f', R=.088)
    tb = b.J['bacia'][1]; faixas = lambda p: np.abs(np.sin((p[:, 1] - .25 * p[:, 2]) * 58)); c = b.nova('couraca', lambda t: L('#8f7a68')[None] * (.58 + .5 * sm(.1, .5, faixas(t.p)))[:, None] * (.85 + .3 * fbm(t.p, 9., 3))[:, None], k=.03, relevo=lambda p, b: .006 * sm(.05, .55, faixas(p)) + .0016 * sm(.03, .16, cel(p, 60.)[1] - cel(p, 60.)[0]), debrum=('#b8a088', .016, 0.)); c.poe(elip((0, tb + .26, -.075), (.215, .30, .15), (-.06, 0, 0)), 'tronco'); c.corte = lambda p, q: p[:, 2] + .035 + .35 * np.maximum(q[:, 0] - .1, 0)
    rb = b.nova('rabo', lambda t: L('#8a7766')[None] * (.6 + .5 * sm(.1, .5, np.abs(np.sin(ao_longo(t.b, t.p) * 40))))[:, None], k=.02); b.cauda([(0, -.05, -.12), (0, -.24, -.26), (.02, -.46, -.36), (.05, -.58, -.52)], [.06, .046, .028, .010], em=rb); return b

def jacare(): # Joca
    b = Boneco('joca', alt=1.03, cab=1.18, larg=1.08, barriga=1.08, grosso=1.08, pesc=-.065); b.tronco(b.pele); b.pescoco(.085); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .145, -.01), (.105, .085, .105)); b.cab((0, .130, .12), (.066, .036, .125), k=.03); b.cab((0, .150, .205), (.036, .022, .026), k=.02); b.cab((.03, .118, .20), (.036, .026, .04), sim=True, k=.02); b.cab((0, .088, .10), (.062, .024, .125), k=.012); b.cab((.05, .205, .045), (.038, .038, .042), sim=True, k=.022); b.cab((.07, .105, .02), (.045, .045, .06), sim=True)
    b.olho((.054, .212, .052), .029, '#e0b428', giro_y=.42, abre=(1.05, .74), pupila=(.42, 1.25), palp='#4f7a34', incl=-.15, tam=.98); P = [(0, .108, .243), (.026, .107, .236), (.052, .104, .20), (.062, .106, .15), (.066, .112, .10), (.078, .128, .05)]; b.bocas(P, r=.0044); d = b.nova('dente', '#f6eed8', k=.002, metal=.2); C = curva([b.H(*q) for q in P], 4)
    for i, q in enumerate(C[1:-5]): s = 1 if i % 2 else -1; q = q * A3(1.0, 1, 1) + A3(.002, 0, .002); d.poe(cone(q, q + A3(.001, s * (.020 if i % 4 < 2 else .014), .001), .0068, .002), 'mand' if s > 0 else 'cabeca', True)
    n = b.nova('nariz', '#2c3a1c', metal=.2); n.poe(elip(b.H(.014, .168, .218), b.Hr(.007, .005, .008)), 'cabeca', True)
    esc = lambda p: sm(.03, .2, (lambda c: c[1] - c[0])(cel(p, 46., 46., 46.))); esq = lambda p: sm(.03, .2, (lambda c: c[1] - c[0])(cel(p, 80.)))
    def cor(t): h = t.hq; e = np.where(t.p[:, 2] < -.02, esc(t.p), esq(t.p)); c = L('#5f9440')[None] * (.62 + .42 * e)[:, None] * (.82 + .36 * fbm(t.p, 8., 3))[:, None]; c = pinta(c, '#3f6a2c', .5 * sm(.02, -.08, t.p[:, 2])); k = sm(.112, .098, h[:, 1]) * sm(-.02, .04, h[:, 2]); k = np.maximum(k, sm(.0, .05, t.p[:, 2]) * sm(.1, .05, t.q[:, 0]) * (h[:, 1] < .05)); return pinta(c, '#e6dca6', k * .92)
    b.pele.cor = cor; b.pele.relevo = lambda p, b: np.where(p[:, 2] < -.02, .0045 * esc(p), .0018 * esq(p)); cr = b.nova('crista', '#466f2e', k=.01, relevo=lambda p, b: .001 * fbm(p, 60., 2)); 
    for i in range(6): a = -.2 + i * .42; cr.poe(cone(b.H(.022, .15 + np.cos(a) * .075, -.01 - np.sin(a) * .095), b.H(.026, .15 + np.cos(a) * .118, -.02 - np.sin(a) * .14), .017, .003), 'cabeca', True)
    b.mao(t=1.14); b.cauda([(0, -.03, -.08), (0, -.22, -.28), (.03, -.46, -.42), (.08, -.68, -.62), (.16, -.72, -.88)], [.115, .092, .066, .040, .012], k=.03)
    for i in range(2, len(b.raboP) - 3): q = b.raboP[i]; cr.poe(cone(q + A3(0, .0, -.0), q + A3(0, .075, -.10) * (1.15 - .035 * i), .026, .003), 'rabo%d' % (1 + min(2, i * 3 // (len(b.raboP) - 1))))
    y = b.J['tronco'][1] + .2; nu = estampa('7', y, .16); base = lambda t: (lambda c: nu(t, pinta(c, '#1d5f9e', sm(.004, 0, np.abs(t.p[:, 1] - y) - .105) * 0 + sm(.012, .008, np.abs(np.abs(t.p[:, 0]) - .125))), '#1d5f9e'))(L('#f3c12f')[None] * np.ones((len(t.p), 1), F) * (.88 + .24 * fbm(t.p, 11., 3))[:, None]); camisa(b, base, manga=.4, desce=.03, gola=.05); gl = b.nova('golac', '#1d5f9e', relevo=tecido); gl.poe(toro((0, max(b.J['cabeca'][1] - .05, b.J['tronco'][1] + .447), .0), (.098, .092), .012, (.1, 0, 0), (1, 1.5)), 'tronco'); calca(b, '#33506e', .9); b.bota('#5a3a26', .20, fivela=OURO)
    q = b.nova('bone', '#c8362e', k=.02, relevo=tecido); q.poe(elip(b.H(0, .205, -.03), b.Hr(.108, .082, .10), (-.1, 0, 0)), 'cabeca'); o = b.H(0, .222, -.03); q.corte = lambda p, w: -(p - o) @ (giro(-.25, 0, 0) @ A3(0, 1, 0)); a = b.nova('abab', '#a82a26', k=.01, relevo=tecido); a.poe(elip(b.H(0, .248, .075), b.Hr(.078, .008, .07), (.05, 0, 0)), 'cabeca'); h = b.nova('haste', OURO, metal=1.); h.poe(cone(b.H(0, .28, -.03), b.H(0, .335, -.035), .006, .006), 'cabeca'); h.poe(elip(b.H(0, .342, -.035), (.012,) * 3), 'cabeca'); x = b.nova('helice', lambda t: np.where((t.h[:, :1] * (t.h[:, 2:3] + .035)) > 0, L('#f3c12f'), L('#1f9c98')), k=.0)
    for i in range(2): x.poe(caixa(b.H(0, .335, -.035), (.085, .006, .018), .004, (.25 * (1 if i else -1), i * 1.5708, 0)), 'cabeca')
    return b

def tapiti(): # Lia
    b = Boneco('lia', alt=.72, cab=1.46, larg=.92, perna=.92, grosso=.95, pesc=-.075); b.tronco(b.pele); b.pescoco(.062); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .152, -.005), (.11, .104, .105)); b.cab((.052, .108, .06), (.05, .045, .046), sim=True); b.cab((.02, .102, .105), (.032, .026, .027), sim=True, k=.016); b.cab((0, .078, .09), (.03, .022, .028), k=.02); b.cab((.046, .208, .078), (.028, .012, .02), sim=True, k=.02)
    b.pele.poe(cadeia([b.H(.036, .232, -.02), b.H(.058, .33, -.045), b.H(.074, .43, -.07), b.H(.082, .50, -.10)], [.024 * b.hs, .036 * b.hs, .033 * b.hs, .010 * b.hs]), 'or', True, k=.016); b.pele.poe(cadeia([b.H(.042, .262, .010), b.H(.06, .335, -.010), b.H(.075, .425, -.036)], [.009 * b.hs, .021 * b.hs, .014 * b.hs]), 'or', True, '-', k=.008); b.orelha = b.H(.036, .235, -.02)
    b.olho((.053, .158, .078), .033, '#7a4a24', giro_y=.42, abre=(1., .88), palp='#b08c68', tam=1.05); n = b.nova('nariz', '#e08a90', k=.008, metal=.2); n.poe(elip(b.H(0, .125, .128), b.Hr(.0155, .0115, .010)), 'cabeca'); b.bocas([(0, .096, .131), (.013, .086, .129), (.032, .088, .114), (.044, .098, .10)]); d = b.nova('dente', '#fffaf0', k=.001, metal=.15); d.poe(caixa(b.H(.0068, .080, .118), b.Hr(.0065, .013, .005), .003), 'cabeca', True)
    rosto = lambda t, c: pinta(pinta(pinta(c, '#fbf2e2', bolha(t.hq, (0, .095, .11), (.06, .036, .045), .35)), '#fbf2e2', .85 * bolha(t.hq, (.056, .165, .09), (.046, .046, .05), .3)), '#efb0a8', sm(-.02, .01, t.hq[:, 2] + .055 * (t.hq[:, 1] - .25) * 6) * bolha(t.hq, (.064, .35, -.02), (.02, .10, .04)))
    b.pele.cor = pelagem('#b08258', '#f6e9d2', rosto, '#f1e2ca', foco=(0, .12, .13)); b.pele.relevo = pelo_relevo((0, .12, .13)); b.mao(t=1.08); ra = b.nova('pompom', lambda t: L('#fff6e6')[None] * (.7 + .4 * rui(t.p, 60.))[:, None], relevo=lambda p, b: .008 * rui(p, 60.)); b.cauda([(0, .02, -.10), (0, .03, -.13), (0, .04, -.16), (0, .045, -.18)], [.05, .055, .055, .045], em=ra)
    y = b.J['tronco'][1] + .21; nu = estampa('10', y, .17); camisa(b, lambda t: nu(t, L('#ff7a26')[None] * (.88 + .24 * fbm(t.p, 11., 3))[:, None], '#fff6e2'), manga=.42, desce=.05, debrum=('#ffd23c', .013, 0.)); calca(b, '#2a5a94', .44, cinto=None, debrum=('#fff6e2', .010, 0.)); me = b.nova('meia', listras('#fff6e2', '#ff7a26', 160., .3, False), k=.03, relevo=tecido); b.pernas(me, .008); yy = b.J['jo'][1] - .07; me.corte = lambda p, q: p[:, 1] - yy; b.bota('#c8362e', .13, sola='#fff6e2'); return b

def jabuti(): # Raimundo
    b = Boneco('raimundo', alt=.98, cab=1.08, larg=1.06, barriga=1.18, perna=.93, pesc=.01); b.tronco(b.pele); b.pescoco(.062); b.braco(b.pele); b.pernas(b.pele, .008)
    b.cab((0, .15, -.005), (.102, .092, .108)); b.cab((0, .125, .075), (.074, .056, .056)); b.cab((0, .112, .115), (.045, .038, .03)); b.cab((0, .078, .075), (.058, .028, .05), k=.014); b.cab((.052, .205, .072), (.034, .015, .024), (.1, .4, .2), sim=True, k=.02)
    b.olho((.058, .170, .068), .0285, '#a8602a', giro_y=.52, abre=(1.05, .70), palp='#8a8350', tam=.95, incl=.12); b.olhos['sono'] = .16; b.bocas([(0, .098, .146), (.024, .092, .138), (.05, .097, .11), (.072, .114, .07), (.08, .13, .04)]); n = b.nova('nariz', '#3a321c'); n.poe(elip(b.H(.012, .128, .143), b.Hr(.0045, .0035, .006)), 'cabeca', True)
    w = b.nova('bigode', lambda t: L('#f4efe4')[None] * (.7 + .4 * fios(t.p, t.b.H(0, .12, .13), .008, .08))[:, None], k=.015, relevo=lambda p, b: .003 * fios(p, b.H(0, .12, .13), .008, .08))
    for a, e, r in [((.008, .112, .142), (.062, .072, .125), .017), ((.03, .102, .134), (.078, .05, .10), .014)]: b.cabc(a, e, r, .004, sim=True, em=w)
    tufos(b, [((.032, .212, .085), (.098, .218, .055), .017)], em=w); es = lambda p, f: (lambda c: sm(.03, .16, c[1] - c[0]))(cel(p, f))
    def cor(t): e = es(t.p, 44.); c = L('#8f8a54')[None] * (.6 + .42 * e)[:, None] * (.85 + .3 * fbm(t.p, 8., 3))[:, None]; q = cel(t.p, 30.); c = pinta(c, '#e2913a', .85 * sm(.32, .2, q[0]) * (q[2] > .45) * (t.h[:, 1] > .0)); c = pinta(c, '#d9704a', .8 * sm(.34, .2, q[0]) * (q[2] > .5) * (t.h[:, 1] < .0)); return pinta(c, '#d9cf9a', .8 * bolha(t.hq, (0, .07, .10), (.08, .03, .08), .4))
    b.pele.cor = cor; b.pele.relevo = lambda p, b: .003 * es(p, 44.) + .001 * fbm(p, 60., 2); g = b.nova('garra', '#4a3f2a', metal=.15); b.mao(t=1.1); b.pata(t=1.14, garra=g); calca(b, '#a08a64', .74, cinto='#5a3a24'); camisa(b, '#86ccbc', manga=.44, gola=.05)
    s = b.nova('suspensorio', '#7a4a2a', k=.05, relevo=couro); b.tronco(s, .021); J = b.J; s.corte = lambda p, q: np.maximum(np.abs(q[:, 0] - .078) - .015, np.maximum(p[:, 1] - J['tronco'][1] - .44, J['bacia'][1] + .06 - p[:, 1]))
    def fs(p): q = p * A3(1, 1, 1) * 7.2; c = _cel((q + A3(.4, .2, 0)).astype(F)).T; return c
    tb = J['bacia'][1]; casco = lambda t: (lambda c: pinta(pinta(L('#4a3520')[None] * (.7 + .5 * fbm(t.p, 14., 3))[:, None], '#e0a840', .9 * sm(.34, .12, c[0])), '#1f150c', sm(.10, .03, c[1] - c[0])))(fs(t.p)); c = b.nova('casco', casco, k=.03, relevo=lambda p, b: (lambda c: .012 * sm(.0, .2, c[1] - c[0]) + .0025 * np.abs(np.sin(c[0] * 34)))(fs(p)), debrum=('#c08a3a', .022, 0.)); c.poe(elip((0, tb + .235, -.105), (.255, .335, .185), (-.05, 0, 0)), 'tronco'); c.corte = lambda p, q: p[:, 2] + .045 + .3 * np.maximum(q[:, 0] - .13, 0)
    chapeu(b, y=.236, copa=(.108, .078, .11), aba=.225, fita='#2e8b57'); b.cauda([(0, -.04, -.12), (0, -.12, -.2), (0, -.18, -.26), (0, -.22, -.3)], [.03, .025, .016, .006]); return b

def maritaca(): # Bel, escritora
    b = Boneco('bel', alt=.97, cab=1.24, larg=.93, barriga=.96, pesc=-.06); b.tronco(b.pele); b.pescoco(.074); b.braco(b.pele, .004); b.pernas(b.pele)
    b.cab((0, .158, -.005), (.112, .114, .11)); b.cab((.055, .12, .045), (.05, .05, .05), sim=True); k = b.nova('bico', lambda t: pinta(L('#f0dfba')[None] * (.85 + .3 * fbm(t.p, 20., 2))[:, None], '#8a7a62', sm(.115, .09, t.h[:, 1]) * .7), k=.02, metal=.25); k.poe(cadeia([b.H(0, .170, .085), b.H(0, .163, .135), b.H(0, .132, .165), b.H(0, .098, .158)], [.040 * b.hs, .036 * b.hs, .021 * b.hs, .005 * b.hs]), 'cabeca'); k.poe(cadeia([b.H(0, .115, .085), b.H(0, .105, .128)], [.03 * b.hs, .016 * b.hs]), 'mand', k=.002); b.queixo = b.H(0, .12, .07)
    b.olho((.066, .172, .066), .030, '#e08a1c', giro_y=.68, abre=(1., .88), palp='#f4ecdc', tam=.92); 
    for a, e, r in [((0, .26, .02), (0, .325, -.05), .03), ((.03, .255, .0), (.045, .315, -.075), .028), ((0, .25, -.03), (0, .29, -.12), .034)]: b.cabc(a, e, r, .005, sim=True)
    def rosto(t, c): h = t.hq; c = pinta(c, '#d8362a', bolha(h, (0, .222, .08), (.062, .035, .06), .3)); c = pinta(c, '#2f7fc4', .8 * sm(.27, .31, h[:, 1])); c = pinta(c, '#f6efe0', bolha(h, (.072, .172, .07), (.05, .042, .042), .12)); c = pinta(c, '#f2c233', .85 * bolha(h, (.06, .105, .06), (.05, .028, .05), .4)); r = eh_rabo(t.b, t); s = ao_longo(t.b, t.p); c = pinta(c, '#2f6fc4', r * sm(.3, .55, s)); c = pinta(c, '#d8362a', r * sm(.62, .8, s)); a = (t.q - t.b.J['co']) @ t.b.db; return pinta(c, '#2f7fc4', (t.q[:, 0] > t.b.J['co'][0]) * (t.h[:, 1] < 0) * sm(.02, .16, a) * .9)
    b.pele.cor = plumagem('#3aa048', '#8fd05a', rosto, '#a8d86a'); b.pele.relevo = penas_relevo(); b.mao(t=1.12); b.cauda([(0, .0, -.09), (0, -.16, -.22), (0, -.42, -.34), (0, -.70, -.44)], [.05, .052, .042, .012])
    e = lambda t, c, h: c.__setitem__(slice(None), pinta(pinta(c, '#fff2d6', sm(.004, 0, np.abs(h - .04) - .010) + sm(.004, 0, np.abs(h - .068) - .003)), '#8fc0ea', .7 * sm(.12, .08, np.abs((np.arctan2(t.p[:, 0], t.p[:, 2]) * 20 / 6.283) % 1 - .5)) * (h > .09) * (t.p[:, 1] < t.b.J['bacia'][1]))); vestido(b, '#2463a8', '#fff2d6', y1=.24, r1=(.30, .27), manga=.62, faixas=e, pregas=12); y = b.J['bacia'][1]
    c = b.nova('corpete', '#6b3f28', k=.05, relevo=couro, debrum=('#d9a441', .008, .8)); b.tronco(c, .031); c.corte = lambda p, q: np.maximum(p[:, 1] - y - .24 + .3 * np.maximum(.06 - q[:, 0], 0), y + .06 - p[:, 1]); h = b.nova('cadarco', '#f0dfba', k=.0)
    for i in range(4): yy = y + .085 + i * .034; z = frente(b, c, yy); h.poe(cone((-.024, yy, z + .001), (.024, yy + .022, z + .001), .0042, .0042), 'tronco'); h.poe(cone((.024, yy, z + .001), (-.024, yy + .022, z + .001), .0042, .0042), 'tronco')
    g = b.nova('golab', '#fff6e6', k=.02, relevo=tecido); g.poe(torno([(.085, .012), (.12, -.03), (.135, -.06)], (0, max(b.J['cabeca'][1] - .05, b.J['tronco'][1] + .447), .004), (1.1, 1.), (.12, 0, 0), .008), 'tronco'); g.corte = lambda p, q: np.minimum(.018 - q[:, 0], p[:, 2]); b.bota('#4a2f22', .30, dobrao='#6b4630', fivela=OURO); faixa_diagonal(b, '#4a2f1e', .042, .012, 1); bolsa(b, '#8a5a34', 1, t=(.09, .07, .036)); li = b.nova('livro', '#a8322c', relevo=couro); li.poe(caixa((.175 * b.larg + .035, y + .02, .02), (.018, .06, .055), .005, (0, 0, -.12)), 'bacia'); return b

def anta(): # Tonho
    b = Boneco('tonho', alt=1.06, cab=1.12, larg=1.18, barriga=1.2, grosso=1.14, pesc=-.075); b.tronco(b.pele); b.pescoco(.095); b.braco(b.pele); b.pernas(b.pele)
    b.cab((0, .162, -.012), (.106, .10, .114)); b.cab((.055, .12, .03), (.052, .052, .06), sim=True); b.cabc((0, .160, .05), (0, .130, .15), .072, .046, k=.04); b.pele.poe(cadeia([b.H(0, .130, .15), b.H(0, .108, .198), b.H(0, .068, .214)], [.044 * b.hs, .034 * b.hs, .025 * b.hs]), 'cabeca', k=.02); b.cabc((0, .092, .05), (0, .078, .148), .044, .026, k=.014)
    b.cab((.094, .25, -.03), (.032, .048, .015), (-.1, .4, -.3), sim=True, k=.02, osso='or'); b.cab((.102, .253, -.014), (.021, .034, .012), (-.1, .4, -.3), sim=True, k=.01, op='-', osso='or'); b.orelha = b.H(.085, .215, -.03)
    for i in range(9): a = -.35 + i * .34; b.cabc((0, .16 + np.cos(a) * .088, .0 - np.sin(a) * .10), (0, .16 + np.cos(a) * .135, -.012 - np.sin(a) * .145), .024, .008, k=.02)
    b.olho((.066, .184, .07), .0265, '#6b4020', giro_y=.6, abre=(1.02, .76), palp='#5c493e', tam=1.); n = b.nova('nariz', '#2a1e1a', metal=.3); n.poe(elip(b.H(.010, .063, .234), b.Hr(.0065, .0055, .005)), 'cabeca', True); b.bocas([(0, .088, .172), (.02, .087, .16), (.034, .089, .13), (.05, .098, .095), (.062, .112, .07)])
    rosto = lambda t, c: pinta(pinta(pinta(c, '#cbb79c', .9 * bolha(t.hq, (.04, .085, .06), (.06, .032, .10), .4)), '#f4ead8', bolha(t.hq, (.112, .292, -.03), (.03, .013, .03), .4)), '#2c211c', sm(.022, .012, t.hq[:, 0]) * sm(.235, .255, np.hypot(t.h[:, 1] - .0, t.h[:, 2] * 1.0) + .0) * (t.h[:, 2] < .06))
    b.pele.cor = pelagem('#6f5a4d', '#a89480', rosto, '#4a3a32', foco=(0, .12, .19), forca=.09); b.pele.relevo = pelo_relevo((0, .12, .19), .0016); g = b.nova('casco', '#2c211c', metal=.25); b.mao(t=1.22); b.pata(t=1.16); T = b.J['to']
    for i in range(3): g.poe(elip((T[0] + .006 + (i - 1) * .039, .026, .128 - abs(i - 1) * .014), (.020, .024, .022)), 'jo', True)
    camisa(b, '#c23a34', manga=.42, gola=.045); calca(b, '#2f4456', .66); yy = mix(b.J['jo'][1], b.J['to'][1], .33); z = b.nova('barra', '#48617a', k=.03, relevo=tecido); b.pernas(z, .021, .72); z.corte = lambda p, q: np.abs(p[:, 1] - yy) - .022; J = b.J; s = b.nova('suspensorio', '#e8b22e', k=.05, relevo=tecido); b.tronco(s, .021); s.corte = lambda p, q: np.maximum(np.abs(q[:, 0] - .088) - .017, np.maximum(p[:, 1] - J['tronco'][1] - .46, J['bacia'][1] + .06 - p[:, 1])); f = b.nova('fivs', OURO, metal=1.); f.poe(caixa((.088, J['tronco'][1] + .16, frente(b, s, J['tronco'][1] + .16, .088) + .002), (.021, .013, .006), .004), 'tronco', True); lenco(b, listras('#f3e6c8', '#c23a34', 150., .4), R=.105); b.cauda([(0, .0, -.12), (0, -.05, -.16), (0, -.1, -.19), (0, -.14, -.2)], [.03, .026, .02, .008]); return b

TODOS = {k: v for k, v in dict(bento=onca, tiao=lontra, nina=mico, zefa=coruja, iris=iris, anisio=anisio, dora=quati, moacir=preguica, cida=tatu, joca=jacare, lia=tapiti, raimundo=jabuti, bel=maritaca, tonho=anta).items()}
if __name__ == '__main__':
    ids = sys.argv[1:] or list(TODOS); import time
    esboco = '-e' in ids; ids = [i for i in ids if i != '-e'] or list(TODOS)
    for i in ids: t = time.time(); constroi(TODOS[i](), os.environ.get('SAIDA', DEST), **(dict(T=512, Tn=320) if esboco else {})); print(i, round(time.time() - t, 1), 's', flush=True)
