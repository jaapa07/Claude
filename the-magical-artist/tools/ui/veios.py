"""Os níveis das páginas: os veios de luz da Tinta Viva e os traços de ouro da Obra-prima, tirados dos próprios desenhos.
Saída: assets/ui/veios/<pagina>.png (R = veios, G = contorno de pincel, B = brilho em volta) para a tela da pena e
assets/ui/niveis.webp (uma coluna por página x 2 linhas, na ordem do livro) para as cartas. Uso: python3 tools/ui/veios.py [pasta de prova]"""
import os, sys
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); UI = os.path.join(RAIZ, 'assets', 'ui')
ORDEM = ['onca', 'espada', 'defensor', 'golem', 'mancha_viva', 'olho', 'lanterna', 'lobo', 'mascara']; W, H = 192, 264; M = 512


def ruido(h, w, passo, sem):
    g = np.random.default_rng(sem); o = np.zeros((h, w), 'f4'); a = 1.; t = 0.
    for k in range(4): q = max(int(passo / 2**k), 2); o += a * cv2.resize(g.random((h // q + 3, w // q + 3)).astype('f4'), (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return o / t


def liso(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def mapa(nome, k):
    im = Image.open(os.path.join(RAIZ, 'assets', 'parchment', nome + '.png')).convert('RGBA'); e = M / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); borda = 14
    a = np.pad(np.asarray(im).astype('f4') / 255, ((borda,) * 2, (borda,) * 2, (0, 0))); h, w = a.shape[:2]; al = a[..., 3]; v = (a[..., 1] * .62 + a[..., 2] * .38) * al
    corpo = cv2.morphologyEx((al > .5).astype('f4'), cv2.MORPH_OPEN, np.ones((3, 3))); n = cv2.connectedComponentsWithStats((corpo > 0).astype('u1'))[2]
    fino = cv2.morphologyEx(cv2.GaussianBlur(v, (0, 0), .8), cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))                            # as linhas claras que o desenho já tem
    q = np.quantile(fino[corpo > 0], (.70, .955)); veio = liso(q[0], q[1], fino) * liso(.3, .8, al); solto = cv2.GaussianBlur(veio, (0, 0), 7); veio *= liso(.02, .13, solto)                    # pontinho sozinho não vira veio
    d = cv2.distanceTransform((al > .5).astype('u1'), cv2.DIST_L2, 5); f = cv2.distanceTransform((al <= .5).astype('u1'), cv2.DIST_L2, 5); s = d - f; larg = 1.2 + 4.2 * ruido(h, w, 70, k + 5)**1.6; seco = ruido(h, w, 9, k + 9) * .55 + ruido(h, w, 60, k + 21) * .45
    grande = np.zeros((h, w), 'f4'); num, lab, st = cv2.connectedComponentsWithStats((al > .5).astype('u1'))[:3]
    for i in range(1, num): grande[lab == i] = min(st[i, cv2.CC_STAT_AREA] / (h * w * .012), 1.0)
    grande = cv2.dilate(grande, np.ones((9, 9))); borda_ = np.exp(-(s / larg)**2) * liso(.34, .47, seco) * grande                                                 # contorno de pincel, grosso aqui e seco ali
    halo = cv2.GaussianBlur(veio, (0, 0), 5) * 1.5 + cv2.GaussianBlur(veio, (0, 0), 15) * 1.5; r = np.clip(np.stack([veio, borda_, halo], -1), 0, 1); return r, borda, im


def carta(nome, r, borda, im, nivel, k):
    """O que a carta desenha por cima da página: no 2, veios de luz; no 3, veios e contorno de ouro e a moldura."""
    e = min(.80 * W / im.width, .60 * H / im.height); w, h = round((im.width + borda * 2) * e), round((im.height + borda * 2) * e); m = cv2.resize(r, (w, h), interpolation=cv2.INTER_AREA); o = np.zeros((H, W, 4), 'f4')
    x, y = (W - w) // 2, round(H * .40 - h / 2); c = np.zeros((H, W, 3), 'f4'); c[max(y, 0):y + h, max(x, 0):x + w] = m[max(-y, 0):, max(-x, 0):][:H - max(y, 0), :W - max(x, 0)]; veio, cont, halo = c[..., 0], c[..., 1], c[..., 2]
    def poe(cor, al):
        al = np.clip(al, 0, 1)[..., None]; a0 = o[..., 3:]; a1 = al + a0 * (1 - al); o[..., :3] = np.where(a1 > 1e-4, (np.array(cor, 'f4') * al + o[..., :3] * a0 * (1 - al)) / np.maximum(a1, 1e-4), o[..., :3]); o[..., 3:] = a1
    if nivel == 2: poe((.10, .52, 1.0), halo * .62); poe((.36, .86, 1.0), np.clip(veio * 1.5, 0, 1)); poe((.95, 1.0, 1.0), liso(.55, 1.0, veio))
    else:
        poe((1.0, .62, .10), halo * .50); poe((.96, .70, .20), np.clip(cont * 1.25, 0, 1)); poe((1.0, .84, .38), np.clip(veio * 1.5, 0, 1)); poe((1.0, .98, .84), liso(.55, 1.0, veio)); yy, xx = np.mgrid[0:H, 0:W].astype('f4'); b = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy))
        n = ruido(H, W, 26, k + 40); g = 1 - liso(6.5 + 3.5 * n, 8.5 + 3.5 * n, b); fio = np.exp(-((b - 13.0) / 1.1)**2) * .9; luz = .5 + .5 * np.sin((xx + yy) * .045 + n * 3); cor = np.array([.80, .53, .12]) + (np.array([1.0, .90, .50]) - np.array([.80, .53, .12])) * luz[..., None]
        for q in (g, fio): al = np.clip(q, 0, 1)[..., None]; o[..., :3] = cor * al + o[..., :3] * (1 - al); o[..., 3:] = al + o[..., 3:] * (1 - al)
        for cx, cy in ((13, 13), (W - 14, 13), (13, H - 14), (W - 14, H - 14)): al = (1 - liso(5.0, 6.6, np.abs(xx - cx) + np.abs(yy - cy)))[..., None]; o[..., :3] = np.array([1.0, .93, .62]) * al + o[..., :3] * (1 - al); o[..., 3:] = al + o[..., 3:] * (1 - al)
    return o


if __name__ == '__main__':
    os.makedirs(os.path.join(UI, 'veios'), exist_ok=True); folha = np.zeros((H * 2, W * len(ORDEM), 4), 'f4')
    for k, n in enumerate(ORDEM):
        r, borda, im = mapa(n, k); Image.fromarray((r * 255).round().astype('u1'), 'RGB').save(os.path.join(UI, 'veios', n + '.png'), optimize=True)
        for i in (2, 3): folha[(i - 2) * H:(i - 1) * H, k * W:(k + 1) * W] = carta(n, r, borda, im, i, k)
        print(n, r.shape[1], 'x', r.shape[0], '%.0f KB' % (os.path.getsize(os.path.join(UI, 'veios', n + '.png')) / 1024))
    Image.fromarray((np.clip(folha, 0, 1) * 255).round().astype('u1'), 'RGBA').save(os.path.join(UI, 'niveis.webp'), quality=88, method=6); print('niveis.webp %.0f KB' % (os.path.getsize(os.path.join(UI, 'niveis.webp')) / 1024))
    if len(sys.argv) > 1:                                                                      # prova: as cartas nos três níveis
        pg = Image.open(os.path.join(RAIZ, 'assets', 'parchment', 'paginas.png')).convert('RGBA'); TODAS = ["onca", "espada", "lanterna", "lanca", "defensor", "lobo", "dragao", "fenix", "mascara", "golem", "mancha_viva", "olho"]; p = Image.new('RGBA', (W * 6 + 70, H * 3 + 40), (30, 28, 44, 255)); f = Image.fromarray((np.clip(folha, 0, 1) * 255).astype('u1'), 'RGBA')
        for k, n in enumerate(ORDEM):
            i = TODAS.index(n); c = pg.crop(((i % 4) * 256, (i // 4) * 352, (i % 4) * 256 + 256, (i // 4) * 352 + 352)).resize((W, H), Image.LANCZOS)
            for l in range(3):
                q = c.copy()
                if l: q.alpha_composite(f.crop((k * W, (l - 1) * H, (k + 1) * W, l * H)))
                p.paste(q, (10 + k * (W + 10), 10 + l * (H + 10)))
        p.convert('RGB').save(os.path.join(sys.argv[1], 'niveis_prova.png'))
