# Gera as texturas de chão (512 px, emendam nos quatro lados) em assets/terreno/.
# Uso, dentro de v2/: python3 tools/make_texturas.py   (precisa de numpy, scipy e pillow)
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
N = 512
rng = np.random.default_rng(11)
Y, X = np.mgrid[0:N, 0:N].astype(float)

def noise(beta=1.8, low=0, high=1e9, seed=0):
    """Ruído periódico 0..1 com espectro 1/f^beta."""
    r = np.random.default_rng(seed)
    f = np.hypot(np.fft.fftfreq(N)[:, None] * N, np.fft.fftfreq(N)[None] * N)
    amp = np.where(f > 0, 1 / np.maximum(f, 1) ** beta, 0) * (f >= low) * (f <= high)
    v = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * amp).real
    v = (v - v.mean()) / v.std()
    return np.clip(v * 0.2 + 0.5, 0, 1)

def blur(a, s): return gf(a, s, mode='wrap')
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) == 2 else t)
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255
def light(h, k=1.0):
    """Luz vinda do alto à esquerda a partir de um mapa de altura."""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    return np.clip((-dx * 0.6 * -1 + -dy * -1 * 0.8) * k, -1, 1)
def save(name, a, q=90):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(f'assets/terreno/{name}.webp', quality=q)

def voronoi(n, relax=3, sx=1.0, sy=1.0, seed=0, warp=0.0):
    r = np.random.default_rng(seed)
    box = np.array([N * sx, N * sy]); p = r.random((n, 2)) * box
    wx = (noise(1.8, 3, 40, seed + 91) - .5) * warp; wy = (noise(1.8, 3, 40, seed + 92) - .5) * warp
    q = np.stack([((X + wx) % N) * sx, ((Y + wy) % N) * sy], -1).reshape(-1, 2) % box
    grid = np.stack([X * sx, Y * sy], -1).reshape(-1, 2)
    for _ in range(relax):
        _, i = cKDTree(p, boxsize=box).query(grid)
        d = (grid - p[i] + box / 2) % box - box / 2
        c = np.bincount(i, minlength=n)[:, None]
        m = np.stack([np.bincount(i, d[:, k], minlength=n) for k in (0, 1)], 1)
        p = (p + m / np.maximum(c, 1)) % box
    d, i = cKDTree(p, boxsize=box).query(q, k=2)
    return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N), i[:, 0].reshape(N, N)

# --- Neve: dunas suaves, sombras azuladas, marcas e brilhos
h = blur(noise(2.0, 2, 30, 1), 5) * 60 + noise(1.6, 14, 70, 2) * 2.2
l = light(h, 0.9)
a = mix(rgb('d3e2f4'), rgb('fbfdff'), smooth(-.45, .4, l))
a = mix(a, rgb('b9cfea'), smooth(.15, .7, -l) * .55)
d = ImageDraw.Draw(im := Image.new('L', (N, N), 0))
for _ in range(90):
    x, y = rng.random(2) * N; w = rng.uniform(3, 9)
    for ox in (-N, 0, N):
        for oy in (-N, 0, N): d.arc((x + ox - w, y + oy - w * .5, x + ox + w, y + oy + w * .5), 10, 170, fill=170, width=1)
a = mix(a, rgb('a9c2e2'), blur(np.array(im) / 255, .6) * .6)
a = mix(a, np.ones(3), (rng.random((N, N)) > .9985) * 1.0)
save('neve', a)

# --- Calçada: pedras arredondadas com neve nas juntas
f1, f2, i = voronoi(150, 4, seed=5, warp=16)
e = f2 - f1
stone = smooth(3.0, 6.5, e)
dome = np.minimum(e, 16) / 16
hh = blur(np.sqrt(dome) * 9, 1.0) + noise(1.6, 6, 60, 8) * 3.0
l = light(hh, 1.0)
r = np.random.default_rng(3); tone = r.random(150)[i]; hue = r.random(150)[i]
base = mix(rgb('9c93a0'), rgb('c9b9a4'), hue) * (0.80 + .32 * tone)[..., None]
s = base * (1.0 + l[..., None] * .75) * (.86 + .28 * noise(1.5, 4, 120, 9))[..., None]
s = mix(s, rgb('fff3dc'), smooth(.35, .9, l) * .45)
snow_j = mix(rgb('a5b6d4'), rgb('e9f1fb'), smooth(.3, .7, noise(1.7, 3, 60, 10)))
a = mix(snow_j, s, stone)
a = mix(a, rgb('55536e'), smooth(1.5, 4, e) * (1 - smooth(4, 7.5, e)) * .55)
cap = smooth(.60, .74, noise(1.9, 2, 40, 13)) * smooth(.2, .8, dome + .3)
a = mix(a, rgb('eef5fd'), cap * .8)
save('calcada', a)

# --- Relva de inverno: folhas pintadas de cima para baixo, flores e salpicos de neve
SS = 2
im = Image.new('RGB', (N * SS, N * SS)); base = mix(rgb('3f7f63'), rgb('62a277'), noise(1.8, 2, 40, 21))
im = Image.fromarray((base * 255).astype('uint8')).resize((N * SS, N * SS), Image.BICUBIC); d = ImageDraw.Draw(im)
tone = noise(1.9, 2, 20, 22); pal = [rgb(c) for c in ('2f6b57', '3f8062', '569a6d', '77b67c', '9fd08f')]
pts = rng.random((9500, 2)) * N; pts = pts[np.argsort(pts[:, 1])]
for x, y in pts:
    t = np.clip(tone[int(y), int(x)] * 1.5 - .25 + rng.normal(0, .16), 0, .999); c = pal[int(t * 5)]
    c = tuple(int(v * 255) for v in c); L = rng.uniform(6, 13); b = rng.uniform(-4, 4); w = rng.uniform(1.1, 2.1)
    for ox in (0, -N, N):
        for oy in (0, N, -N):
            u, v = x + ox, y + oy
            if -20 < u < N + 20 and -20 < v < N + 20:
                d.polygon([((u - w) * SS, v * SS), ((u + w) * SS, v * SS), ((u + b) * SS, (v - L) * SS)], fill=c)
for _ in range(70):
    x, y = rng.uniform(8, N - 8, 2); c = [(255, 255, 255), (255, 226, 130), (190, 205, 255), (255, 190, 215)][rng.integers(4)]
    for k in range(5):
        an = k * 1.2566; u, v = x + np.cos(an) * 2.3, y + np.sin(an) * 1.8
        d.ellipse([(u - 1.6) * SS, (v - 1.4) * SS, (u + 1.6) * SS, (v + 1.4) * SS], fill=c)
    d.ellipse([(x - 1.1) * SS, (y - 1.1) * SS, (x + 1.1) * SS, (y + 1.1) * SS], fill=(245, 180, 60))
a = np.array(im.resize((N, N), Image.LANCZOS)) / 255
a = mix(a, rgb('eaf4fb'), smooth(.63, .72, noise(1.5, 5, 90, 25)) * .75)
save('relva', a)

# --- Gelo: placas com rachaduras finas e riscos de brilho
f1, f2, i = voronoi(26, 1, seed=31, warp=60); g1, g2, _ = voronoi(90, 0, seed=32, warp=40)
a = mix(rgb('6fb4de'), rgb('b8e6f8'), noise(1.9, 1, 30, 33))
a = a * (.95 + .1 * np.random.default_rng(4).random(26)[i])[..., None]
c1 = 1 - smooth(0, 2.6, f2 - f1); c2 = (1 - smooth(0, 1.6, g2 - g1)) * smooth(.45, .6, noise(1.8, 2, 20, 34))
a = mix(a, rgb('3f86bd'), np.roll(c1, 2, 0) * .45); a = mix(a, rgb('f4fdff'), np.clip(c1 + c2 * .6, 0, 1) * .9)
st = noise(1.0, 3, 200, 35)[:, :]; k = (X + Y * 1) % N
sh = blur(np.random.default_rng(6).random(N), 5); sh = (sh - sh.min()) / np.ptp(sh)
a = mix(a, np.ones(3), smooth(.72, .86, sh[k.astype(int)]) * .4 * smooth(.35, .6, noise(1.9, 1, 10, 36)))
save('gelo', a)

# --- Paredão: blocos altos lapidados, veios frios e gelo escorrido
f1, f2, i = voronoi(64, 1, sx=1.0, sy=.42, seed=41, warp=26)
r = np.random.default_rng(8); nx, ny = r.normal(0, 1, (2, 64)); e = f2 - f1
b = .5 + (nx[i] * -.10 + ny[i] * -.10) + (noise(1.6, 3, 90, 42) - .5) * .45
a = mix(rgb('3a4160'), rgb('9aa3c0'), np.clip(b, 0, 1))
hh = blur(np.minimum(e, 9), 1) + noise(1.7, 5, 60, 43) * 7
l = light(hh, .7); a = a * (1 + .55 * l)[..., None]
a = mix(a, rgb('cfe0f6'), smooth(.35, .85, l) * .5)
a = mix(a, rgb('20263f'), (1 - smooth(.5, 3, e)) * .75)
save('paredao', a)

# --- Água: teia de luz (cinza) usada em duas camadas que se cruzam
f1, f2, i = voronoi(70, 1, seed=51, warp=30)
c = np.exp(-(f2 - f1) / 4.5); g1, g2, _ = voronoi(220, 1, seed=52, warp=20)
save('caustica', np.repeat((c * .8 + np.exp(-(g2 - g1) / 2.2) * .3)[..., None], 3, 2))

# --- Ruídos usados pelo shader (R largo, G médio, B fino)
save('ruido', np.stack([noise(2.0, 1, 12, 61), noise(1.7, 3, 40, 62), noise(1.3, 8, 160, 63)], -1), 96)

# --- Luz radial macia
q = 128; yy, xx = np.mgrid[0:q, 0:q]; r = np.hypot(xx - 63.5, yy - 63.5) / 63.5
al = np.clip(1 - r, 0, 1) ** 2.2
Image.fromarray((np.dstack([np.ones((q, q, 3)), al]) * 255).astype('uint8')).save('assets/terreno/luz.webp', quality=95)
