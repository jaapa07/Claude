"""Os trinta e dois desenhos da Eira (capítulo 16): linhas à mão livre, cada um com o traço que ela não teve coragem de fazer.   uso: python3 rascunhos.py [prova.png]
Grava data/rascunhos.json. Cada desenho: corpo (contornos que recebem cor), linhas, falta (o que o jogador pinta), cheio (o que ganha cor com o traço novo), cor. Tudo de -0,5 a 0,5, olhando para a direita."""
import json, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))

def macio(p, n=9, fecha=False):
    p = [np.array(q, float) for q in p]; r = []; m = len(p); k = range(m if fecha else m - 1); P = (lambda i: p[i % m]) if fecha else (lambda i: p[min(max(i, 0), m - 1)])
    for i in k:
        a, b, c, d = P(i - 1), P(i), P(i + 1), P(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False): r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    r.append(P(m) if fecha else p[-1]); return [[round(float(x), 3), round(float(y), 3)] for x, y in r]
def oval(cx, cy, rx, ry, a=0., de=0., ate=360., n=24):
    t = np.radians(np.linspace(de, ate, n + 1)); c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); x, y = rx * np.cos(t), ry * np.sin(t); return [[round(float(cx + u * c - v * s), 3), round(float(cy + u * s + v * c), 3)] for u, v in zip(x, y)]
F = lambda *p: macio(p, 7, True)
L = lambda *p: macio(p, 7)
D = {}
# o pardal da janela: falta a asa
c = F((.34, .20), (.22, .30), (.08, .24), (-.06, .10), (-.26, .02), (-.20, -.14), (.00, -.22), (.18, -.14), (.28, .02))
D['pardal'] = dict(cor='c98a4a', corpo=[c, [[.33, .22], [.46, .17], [.33, .13]], [[-.22, .03], [-.47, .12], [-.44, -.02], [-.20, -.10]]], linhas=[c, [[.33, .22], [.46, .17], [.33, .13]], [[-.22, .03], [-.47, .12], [-.44, -.02], [-.20, -.10]], oval(.24, .19, .018, .022, n=10), L((.02, -.22), (.01, -.33), (.08, -.35)), L((.10, -.20), (.10, -.33), (.17, -.34)), L((.28, .02), (.20, .08), (.12, .05))],
    falta=L((.10, .08), (-.04, .22), (-.24, .40), (-.20, .16), (-.10, .00), (.06, -.04), (.10, .08)))
# o gato que dorme na pedra de tinta: falta o rabo
c = F((.10, .14), (-.06, .10), (-.18, -.06), (-.20, -.28), (-.10, -.36), (.12, -.36), (.20, -.30), (.17, -.10)); h = F((.10, .12), (.05, .26), (.10, .36), (.22, .37), (.33, .34), (.36, .22), (.28, .11))
D['gato'] = dict(cor='6f7fa8', corpo=[c, h, [[.08, .32], [.08, .49], [.18, .37]], [[.24, .37], [.34, .48], [.35, .31]]], linhas=[c, h, [[.08, .32], [.08, .49], [.18, .37]], [[.24, .37], [.34, .48], [.35, .31]], L((.15, .25), (.18, .28), (.21, .25)), L((.27, .25), (.30, .28), (.33, .25)), L((.22, .20), (.245, .175), (.27, .20)), L((.34, .19), (.47, .21)), L((.34, .17), (.46, .14)), L((.10, -.35), (.09, -.20), (.04, -.12))],
    falta=L((-.18, -.30), (-.34, -.34), (-.44, -.22), (-.36, -.10), (-.30, .04), (-.38, .16)), fio=True)
# o peixe do rio das lanternas: falta a cauda
c = F((.42, .00), (.26, .16), (.04, .20), (-.16, .08), (-.24, .00), (-.16, -.08), (.04, -.20), (.26, -.15))
D['peixe'] = dict(cor='e2653c', corpo=[c, [[.12, .19], [.00, .34], [-.10, .13]], [[.06, -.19], [-.04, -.31], [-.10, -.12]]], linhas=[c, [[.12, .19], [.00, .34], [-.10, .13]], [[.06, -.19], [-.04, -.31], [-.10, -.12]], oval(.30, .05, .024, .028, n=12), L((.20, .14), (.15, .00), (.20, -.13))] + [oval(x, y, .05, .05, 0, 100, 260, 8) for x, y in ((.08, .06), (.08, -.06), (-.01, .00), (-.06, .07), (-.06, -.07))],
    falta=L((-.22, .02), (-.34, .16), (-.47, .24), (-.40, .02), (-.47, -.22), (-.33, -.14), (-.22, -.02)))
# o coelho: falta a outra orelha
c = F((.06, .02), (-.14, .06), (-.32, -.04), (-.36, -.22), (-.24, -.34), (.06, -.34), (.18, -.28), (.16, -.10)); h = F((.08, .06), (.10, .18), (.22, .22), (.34, .14), (.36, .04), (.24, -.04), (.12, -.02))
D['coelho'] = dict(cor='d9a7b4', corpo=[c, h, F((.14, .19), (.02, .36), (-.02, .48), (.08, .46), (.18, .32), (.21, .21)), oval(-.39, -.18, .065, .065)], linhas=[c, h, L((.14, .19), (.02, .36), (-.02, .48), (.08, .46), (.18, .32), (.21, .21)), oval(-.39, -.18, .065, .065), oval(.25, .11, .020, .026, n=10), L((.36, .06), (.33, .04), (.32, .01)), L((-.20, -.33), (-.22, -.20), (-.12, -.12), (-.02, -.18)), L((.10, -.33), (.18, -.35), (.24, -.33))],
    falta=L((.22, .21), (.24, .36), (.33, .49), (.40, .42), (.36, .28), (.28, .19)))
# o sapo da bacia: falta a perna de pular
c = F((.36, .06), (.24, .16), (.04, .12), (-.16, .00), (-.28, -.18), (-.20, -.28), (.10, -.28), (.28, -.18))
D['sapo'] = dict(cor='5fa05a', corpo=[c, oval(.16, .18, .085, .085), oval(.30, .15, .07, .075)], linhas=[c, oval(.16, .18, .085, .085), oval(.30, .15, .07, .075), oval(.18, .19, .025, .03, n=10), oval(.32, .16, .022, .028, n=10), L((.37, .03), (.26, -.02), (.12, .01)), L((.20, -.18), (.24, -.30), (.36, -.32)), L((.10, -.24), (.12, -.33), (.22, -.35))],
    falta=L((-.06, -.04), (-.26, .10), (-.42, .00), (-.34, -.16), (-.16, -.24), (-.30, -.34), (-.46, -.35)))
# a borboleta: falta a outra asa
D['borboleta'] = dict(cor='8f6ad0', corpo=[F((-.02, .06), (-.16, .34), (-.38, .38), (-.42, .18), (-.24, .02)), F((-.02, .00), (-.26, -.04), (-.34, -.22), (-.20, -.34), (-.06, -.18)), oval(0, -.03, .035, .19)], linhas=[F((-.02, .06), (-.16, .34), (-.38, .38), (-.42, .18), (-.24, .02)), F((-.02, .00), (-.26, -.04), (-.34, -.22), (-.20, -.34), (-.06, -.18)), oval(0, -.03, .035, .19), L((-.01, .15), (-.06, .28), (-.12, .30)), L((.01, .15), (.06, .28), (.12, .30)), oval(-.27, .23, .055, .06), oval(-.20, -.18, .04, .045)],
    falta=L((.02, .06), (.16, .34), (.38, .38), (.42, .18), (.22, .01), (.34, -.22), (.20, -.34), (.06, -.18), (.02, .00)))
# a tartaruga do lago: falta o casco
D['tartaruga'] = dict(cor='4f9a8c', corpo=[F((.26, -.08), (.30, .06), (.40, .10), (.48, .03), (.44, -.08), (.34, -.14)), F((-.24, -.14), (-.30, -.30), (-.20, -.34), (-.12, -.20)), F((.10, -.20), (.12, -.33), (.22, -.34), (.22, -.16))], linhas=[L((.26, -.08), (.30, .06), (.40, .10), (.48, .03), (.44, -.08), (.34, -.14)), L((-.32, -.13), (-.10, -.19), (.14, -.19), (.30, -.12)), L((-.24, -.14), (-.30, -.30), (-.20, -.34), (-.12, -.20)), L((.10, -.20), (.12, -.33), (.22, -.34), (.22, -.16)), L((-.32, -.14), (-.42, -.20)), oval(.40, .03, .018, .022, n=10), L((.46, -.02), (.41, -.05))],
    falta=L((-.32, -.12), (-.28, .12), (-.10, .28), (.08, .27), (.24, .11), (.30, -.10)))
# a onça amassada: faltam a orelha, o rabo e a curva das costas, a do mestre
COSTAS = [(.24, .20), (.12, .15), (-.02, .20), (-.18, .21), (-.32, .13), (-.38, -.02)]
t = F((.24, .10), (.20, .22), (.26, .32), (.38, .34), (.47, .26), (.48, .14), (.40, .06), (.30, .05)); c = macio(COSTAS, 7) + L((-.38, -.02), (-.34, -.14), (-.08, -.13), (.12, -.15), (.26, -.10), (.30, .08))
pata = lambda x, d, w=.055: L((x - w, -.13), (x - w - .01 + d * .6, -.24), (x - w - .01 + d, -.35), (x + w + .035 + d, -.36), (x + w + .01 + d * .6, -.24), (x + w, -.13))
P = [pata(.20, .05), pata(.06, -.02), pata(-.18, .03), pata(-.30, -.05)]
D['onca'] = dict(cor='e9a63a', corpo=[c, t] + P + [[[.22, .29], [.235, .42], [.32, .34]]], linhas=[L((.30, .08), (.27, -.02), (.26, -.10), (.12, -.15), (-.08, -.13), (-.24, -.15)), t] + P + [L((.22, .29), (.235, .42), (.32, .34)), oval(.36, .23, .016, .024, n=10), oval(.43, .23, .014, .022, n=10), L((.38, .15), (.42, .12), (.455, .155)), L((.40, .18), (.42, .165), (.44, .18))] + [oval(x, y, .036, .027, 20, 40, 330, 9) for x, y in ((-.24, .05), (-.11, .10), (.03, .08), (.15, .05), (-.16, -.05), (-.02, -.04), (.11, -.06))],
    faltas=[L((.37, .345), (.42, .44), (.475, .43), (.468, .27)), L((-.37, .00), (-.47, .03), (-.495, .18), (-.43, .30), (-.37, .24), (-.42, .17)), macio(COSTAS, 9)], falta=[])
def grava(): json.dump({n: dict(cela=i, cor=q['cor'], faltas=q.get('faltas') or [q['falta']]) for i, (n, q) in enumerate(D.items())}, open(os.path.join(AQUI, '../../data/rascunhos.json'), 'w'), separators=(',', ':')); print('rascunhos', len(D), os.path.getsize(os.path.join(AQUI, '../../data/rascunhos.json')))
def folha():
    """As oito numa folha só (assets/story/rascunhos.png, 1024 x 512): vermelho = distância até a linha (128 = a beira do traço), verde = cor (255 corpo, 128 o que o traço novo fecha), azul = onde o traço novo está (0 a 1), alfa = distância até ele."""
    from PIL import Image, ImageDraw
    from scipy import ndimage as nd
    T, X, AL = 256, 4, 9.; W = T * X; out = np.zeros((T * 2, T * 4, 4), np.uint8)
    V = lambda l: [(W / 2 + x * W * .9, W / 2 - y * W * .9) for x, y in l]
    for i, (n, q) in enumerate(D.items()):
        def risca(ls, w):
            im = Image.new('L', (W, W)); d = ImageDraw.Draw(im)
            for l in ls: p = V(l); d.line(p, fill=255, width=w, joint='curve'); [d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255) for x, y in p]
            return np.asarray(im) > 0
        def dist(m): d = np.where(m, nd.distance_transform_edt(m), -nd.distance_transform_edt(~m)) / X; return np.clip(.5 + d / (2 * AL), 0, 1)[X // 2::X, X // 2::X]
        fs = q.get('faltas') or [q['falta']]; im = Image.new('L', (W, W)); d = ImageDraw.Draw(im)
        if n != 'onca' and not q.get('fio'): [d.polygon(V(f), fill=128) for f in fs]
        [d.polygon(V(c), fill=255) for c in q['corpo']]; cheio = np.asarray(im.resize((T, T), Image.BOX))
        pts = np.array([p for f in fs for p in V(f)]) / X; u = np.concatenate([(k + np.linspace(0, 1, len(f))) / len(fs) for k, f in enumerate(fs)]); yy, xx = np.mgrid[:T, :T]; perto = ((xx[..., None] + .5 - pts[:, 0]) ** 2 + (yy[..., None] + .5 - pts[:, 1]) ** 2).argmin(-1)
        y, x = (i // 4) * T, (i % 4) * T; out[y:y + T, x:x + T] = np.stack([dist(risca(q['linhas'], 15)) * 255, cheio, u[perto] * 255, dist(risca(fs, 20)) * 255], -1).astype(np.uint8)
    a = os.path.join(AQUI, '../../assets/story/rascunhos.png'); Image.fromarray(out).save(a, optimize=True); print('folha', os.path.getsize(a))
def prova(arq):
    from PIL import Image, ImageDraw
    T = 300; im = Image.new('RGB', (T * 4, T * 4), '#f3e7cf'); d = ImageDraw.Draw(im)
    for i, (n, q) in enumerate(D.items()):
        for k in range(2):
            ox, oy = (i % 4) * T + T / 2, (i // 4 * 2 + k) * T + T / 2; V = lambda l: [(ox + x * T * .9, oy - y * T * .9) for x, y in l]; fs = q.get('faltas') or [q['falta']]
            if k:
                for c in q['corpo'] + [f for f in fs if not q.get('fio') and n != 'onca']: d.polygon(V(c), fill='#' + q['cor'])
            for l in q['linhas']: d.line(V(l), fill='#2a1c34', width=4, joint='curve')
            for f in fs:
                if k: d.line(V(f), fill='#1b3fd0', width=6, joint='curve')
                else: [d.ellipse([x - 2, y - 2, x + 2, y + 2], fill='#5f9bff') for x, y in V(f)[::2]]
    im.save(arq)
if __name__ == '__main__': grava(); folha(); [prova(a) for a in sys.argv[1:]]
