"""Pinceladas de cada desenho: os traços que o jogador segue com o dedo e a ordem em que a tinta aparece no papiro.
Saída: data/pinceladas.json (linhas prontas, de 0 a 1 dentro do desenho) e assets/parchment/ordem_<nome>.png (cinza: 0 = primeiro toque, 255 = último).
uso: python3 tracos.py [pasta de prova]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); PAPEL = os.path.join(RAIZ, 'assets', 'parchment')
circ = lambda x, y, rx, ry, de=90, voltas=1., n=14, fim=1.: [(x + rx * (1 + (fim - 1) * i / n) * np.cos(np.radians(de + 360 * voltas * i / n)), y + ry * (1 + (fim - 1) * i / n) * np.sin(np.radians(de + 360 * voltas * i / n))) for i in range(n + 1)]
# cada traço passa por estes pontos (x, y do desenho, y para baixo)
TRACOS = dict(
    lanca=[[(.36, .985), (.385, .88), (.40, .74), (.415, .58), (.425, .44), (.445, .31), (.47, .215)],                                             # a haste, de uma vez
           circ(.475, .180, .150, .036),                                                                                                       # o aro
           [(.27, .168), (.35, .115), (.44, .055), (.50, .008), (.50, .008), (.56, .055), (.64, .115), (.73, .168)],                             # a lâmina
           [(.92, .125), (.95, .165), (.86, .225), (.56, .252), (.74, .295), (.62, .355), (.28, .405), (.20, .455), (.40, .490), (.63, .525), (.52, .580), (.30, .640), (.25, .70)]],      # a fita
    espada=[[(.59, .335), (.545, .45), (.45, .60), (.32, .76), (.19, .88), (.05, .978)], [(.31, .328), (.42, .292), (.61, .283), (.77, .305), (.91, .352)], [(.64, .268), (.70, .185), (.77, .10), (.86, .022), (.86, .022), (.90, .09), (.94, .158)],
            [(.86, .415), (.93, .445), (.80, .505), (.57, .565), (.34, .612), (.12, .66), (.09, .715), (.17, .79)]],
    onca=[[(.43, .12), (.33, .06), (.18, .07), (.06, .19), (.05, .34), (.16, .41), (.29, .31), (.44, .215), (.60, .185), (.74, .25), (.88, .38), (.95, .50)], [(.955, .55), (.89, .53), (.815, .53), (.80, .62), (.855, .70)],
          [(.33, .36), (.25, .50), (.14, .64), (.07, .82)], [(.55, .54), (.62, .66), (.75, .78), (.93, .90)], circ(.565, .325, .072, .112, 60, 2., 22, .12)],
    golem=[[(.10, .40), (.15, .22), (.32, .09), (.52, .10), (.67, .20), (.73, .38)], [(.12, .30), (.055, .48), (.07, .66), (.12, .82)], [(.66, .42), (.80, .52), (.94, .62), (.95, .78), (.85, .86), (.77, .75), (.83, .66)], [(.45, .44), (.43, .60), (.36, .76), (.25, .93)], circ(.355, .345, .062, .076, 0, 1.)],
    olho=[circ(.56, .565, .36, .38, 200, 2.2, 30, .22), [(.08, .30), (.20, .42), (.36, .50)], [(.95, .30), (.80, .40), (.70, .48)]],
    mancha_viva=[[(.03, .86), (.12, .70), (.24, .56), (.32, .34), (.42, .20), (.58, .08), (.71, .14)], [(.45, .42), (.60, .48), (.74, .66), (.95, .87)], circ(.41, .70, .055, .085, 0, 1.)],
    lanterna=[[(.50, .31), (.30, .33), (.235, .43), (.235, .64), (.30, .755), (.50, .775), (.70, .755), (.765, .64), (.765, .43), (.70, .33), (.52, .31)], [(.40, .30), (.40, .22), (.52, .18), (.60, .12), (.62, .03), (.76, .02), (.77, .10)], [(.50, .42), (.43, .54), (.44, .62), (.50, .64), (.57, .61), (.57, .54), (.51, .43)]],
    lobo=[[(.17, .19), (.085, .23), (.02, .37), (.05, .52), (.17, .54), (.30, .45), (.43, .31), (.56, .19), (.70, .15), (.84, .27), (.93, .41), (.975, .50)], [(.96, .53), (.90, .55), (.855, .50), (.875, .57), (.92, .60)],
          [(.55, .40), (.50, .57), (.62, .71), (.73, .84), (.79, .91)], [(.68, .54), (.79, .67), (.91, .81)], [(.30, .42), (.22, .55), (.13, .66), (.08, .78)]],
    mascara=[[(.59, .15), (.42, .165), (.27, .26), (.18, .43), (.25, .64), (.41, .81), (.52, .84), (.68, .74), (.80, .50), (.775, .29), (.66, .17), (.61, .155)], [(.26, .47), (.335, .34), (.43, .44)], [(.54, .405), (.625, .30), (.715, .39)], [(.215, .535), (.32, .655), (.465, .67), (.635, .63), (.77, .457)]],
    gota=[[(.515, .055), (.44, .24), (.33, .43), (.268, .58), (.30, .72), (.40, .81), (.50, .832), (.61, .805), (.70, .72), (.733, .59), (.67, .43), (.57, .24), (.53, .10)]],
    coracao=[[(.50, .38), (.42, .26), (.30, .235), (.195, .33), (.20, .47), (.32, .64), (.50, .81), (.50, .81), (.68, .64), (.80, .47), (.805, .33), (.70, .235), (.58, .26), (.505, .36)]],
    pena=[[(.15, .95), (.245, .845), (.33, .70), (.47, .47), (.63, .27), (.82, .11)]],
    defensor=[[(.02, .74), (.16, .60), (.30, .46), (.34, .28), (.46, .17), (.58, .04)], [(.58, .04), (.70, .16), (.82, .22), (.96, .30), (.93, .52), (.86, .60)], [(.44, .40), (.40, .62), (.24, .84), (.10, .97)], [(.72, .44), (.76, .66), (.84, .84), (.97, .95)]],
)


def linha(pts, prop, n=72):
    """Curva suave pelos pontos, com passos iguais na medida real do desenho (prop = altura / largura)."""
    P = np.asarray(pts, float) * [1, prop]; P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        if np.allclose(b, c): o.append(b); continue                          # ponto repetido = quina
        if np.allclose(a, b): a = 2 * b - c
        if np.allclose(c, d): d = 2 * c - b
        t = np.linspace(0, 1, 24, endpoint=False)[:, None]; o.extend(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    o.append(P[-2]); o = np.array(o); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, o[:, k]) for k in (0, 1)], 1) / [1, prop]


def ordem(nome, linhas, lado=300):
    im = Image.open(os.path.join(PAPEL, nome + '.png')).convert('RGBA'); w, h = im.size; e = lado / max(w, h); a = np.asarray(im.resize((max(int(w * e), 8), max(int(h * e), 8)), Image.LANCZOS))[..., 3] / 255.; H, W = a.shape; n = len(linhas)
    ys, xs = np.where(a > .12); P = np.stack([(xs + .5) / W, (ys + .5) / H * h / w], 1); d = np.zeros((n, len(P))); t = np.zeros((n, len(P)))
    for k, l in enumerate(linhas): d[k], i = cKDTree(l * [1, h / w]).query(P); t[k] = i / (len(l) - 1)
    k = d.argmin(0); v = (k + np.clip(t[k, np.arange(len(P))], 0, 1) * .95 + .02) / n
    O = np.full((H, W), np.nan); O[ys, xs] = v; ind = nd.distance_transform_edt(np.isnan(O), return_distances=False, return_indices=True); return Image.fromarray((np.clip(O[tuple(ind)], 0, 1) * 255).astype('u1'))


if __name__ == '__main__':
    saida = {}
    for n, l in TRACOS.items():
        w, h = Image.open(os.path.join(PAPEL, n + '.png')).size; L = [linha(t, h / w) for t in l]; saida[n] = [[[round(float(x), 4), round(float(y), 4)] for x, y in t] for t in L]; ordem(n, L).save(os.path.join(PAPEL, 'ordem_' + n + '.png'))
        if len(sys.argv) > 1:
            im = Image.open(os.path.join(PAPEL, n + '.png')).convert('RGBA'); b = Image.new('RGBA', im.size, (240, 228, 200, 255)); b.alpha_composite(im); e = 700 / max(w, h); b = b.convert('RGB').resize((int(w * e), int(h * e))); d = ImageDraw.Draw(b)
            for k, t in enumerate(L): q = [(x * b.width, y * b.height) for x, y in t]; d.line(q, fill=[(255, 60, 30), (20, 160, 60), (240, 150, 0), (200, 0, 200), (0, 150, 200)][k % 5], width=5); d.ellipse([q[0][0] - 9, q[0][1] - 9, q[0][0] + 9, q[0][1] + 9], fill=(255, 255, 255), outline=(255, 0, 0))
            b.save(os.path.join(sys.argv[1], 'traco_' + n + '.png'))
        print(n, len(L))
    from premios import selos
    for n, L in selos().items(): saida[n] = [[[round(float(x), 4), round(float(y), 4)] for x, y in t] for t in L]                                # símbolos dos selos de papel
    json.dump(saida, open(os.path.join(RAIZ, 'data', 'pinceladas.json'), 'w'), separators=(',', ':'))
