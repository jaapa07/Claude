"""som.py : biblioteca de som dos pilotos (tudo sintetizado aqui, 48 kHz estéreo). Quem usa: trilhas.py.
Melodias que já existiam: só domínio público (Für Elise, Berceuse de Brahms)."""
import numpy as np, os, subprocess, tempfile, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, lfilter, resample_poly
SR = 48000; AQ = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(7); tau = 2 * np.pi
T = lambda s: np.arange(int(s * SR)) / SR
hz = lambda n: 440 * 2 ** ((np.asarray(n, float) - 69) / 12)
ru = lambda n: rng.standard_normal(int(n))
def filt(x, lo=None, hi=None, o=2):
    s = butter(o, [lo, hi], 'band', fs=SR, output='sos') if lo and hi else butter(o, lo, 'high', fs=SR, output='sos') if lo else butter(o, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
cs = lambda f, t: np.cumsum(np.broadcast_to(f, t.shape)) / SR
sen = lambda f, t: np.sin(tau * cs(f, t))
def saw(f, t, p0=0.):                                   # serra sem aliasing (polyBLEP)
    f = np.broadcast_to(np.asarray(f, float), t.shape); p = (cs(f, t) + p0) % 1; d = np.maximum(f / SR, 1e-6); y = 2 * p - 1; a = p < d; b = p > 1 - d; q = p[a] / d[a]; y[a] -= q + q - q * q - 1; q = (p[b] - 1) / d[b]; y[b] -= q * q + q + q + 1; return y
qua = lambda f, t, w=.5: .5 * (saw(f, t) - saw(f, t, w))  # pulso
def bor(x, a=.003, d=.012):                             # bordas sem estalo
    x = np.array(x, float); n = max(1, int(a * SR)); m = max(1, int(d * SR)); n = min(n, len(x)); m = min(m, len(x)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
nor = lambda x, v=1.: x * (v / (np.abs(x).max() + 1e-9))
def espectro(x, g): f = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f * g(w), len(x))
FORM = dict(a=[(760, 120, 1), (1220, 140, .6), (2650, 220, .25), (3400, 260, .12)], o=[(460, 95, 1), (830, 120, .55), (2700, 220, .12)], u=[(330, 85, 1), (720, 110, .32), (2600, 220, .05)], e=[(450, 95, 1), (1900, 180, .5), (2600, 220, .3)], x=[(700, 230, 1), (1350, 270, .8), (2600, 420, .3)])
formante = lambda x, v: espectro(x, lambda w: sum(a * np.exp(-((w - c) / b) ** 2) for c, b, a in FORM[v]) + .004)
def ruido(f, s, bw=600):                                # ruído com centro móvel f(t)
    t = T(s); n = filt(ru(len(t)), hi=bw); m = filt(ru(len(t)), hi=bw); p = tau * cs(f, t); return nor(n * np.sin(p) + m * np.cos(p))
# ---------- bateria
def bumbo(s=.36, p=46, a=170, d=8, c=.25): t = T(s); return bor(np.tanh(2 * sen(p + a * np.exp(-t * 38), t) * np.exp(-t * d)) + c * np.exp(-t * 380) * ru(len(t)), .0005)
def caixa(s=.2): t = T(s); return bor(.6 * sen(185 + 90 * np.exp(-t * 60), t) * np.exp(-t * 26) + .75 * filt(ru(len(t)), 1400, 9500) * np.exp(-t * 21), .0005)
def palma(): t = T(.26); n = filt(ru(len(t)), 900, 6500); return bor(n * sum(np.where(t >= a, np.exp(-(t - a) * (130 if a < .02 else 22)), 0) for a in (0, .010, .021)), .0005)
def prato(k=75, s=.06): t = T(s); return bor(filt(ru(len(t)), 7000) * np.exp(-t * k), .0005)
def ganza(s=.07): t = T(s); return filt(ru(len(t)), 4500, 12000) * np.sin(np.pi * t / s) ** 2
def surdo(p=62, s=.5, d=6): t = T(s); return bor(np.tanh(1.5 * sen(p * (1 + .35 * np.exp(-t * 40)), t) * np.exp(-t * d)) + .1 * filt(ru(len(t)), hi=900) * np.exp(-t * 60), .001)
def tamborim(p=1.): t = T(.09); return bor((sen(720 * p * (1 + .12 * np.exp(-t * 90)), t) + .5 * sen(1210 * p, t)) * np.exp(-t * 58) + .35 * filt(ru(len(t)), 2500) * np.exp(-t * 120), .0005)
def agogo(m=82): t = T(.3); return bor((qua(hz(m), t) + .6 * qua(hz(m) * 1.47, t)) * np.exp(-t * 17) * .6, .0005)
def tom(p=120, s=.3): t = T(s); return bor(sen(p * (1 + .5 * np.exp(-t * 34)), t) * np.exp(-t * 11) + .2 * ru(len(t)) * np.exp(-t * 90), .0005)
def cuica(a, b, s=.22): t = T(s); k = t / s; return bor(formante(saw(a + (b - a) * np.sin(k * np.pi / 2), t), 'a') * 6 * np.exp(-t * 4), .01, .03)
# ---------- notas
def baixo(m, s, b=2.): t = T(s); f = hz(m); return bor(np.tanh(b * (sen(f, t) + .35 * filt(saw(f, t), hi=700)) * np.exp(-t * 2.2)) * .8, .004, .02)
def corda(m, s=1., d=.995, br=3500):                    # violão / cavaquinho (Karplus-Strong)
    f = hz(m); L = SR / f; n = int(L); a = L - n; e = np.zeros(int(s * SR)); e[:n] = filt(ru(n + 200), hi=br)[200:200 + n]; c = np.zeros(n + 2); c[0] = 1; c[n] = -d * (1 - a); c[n + 1] -= d * a; return bor(nor(lfilter([1.], c, e)), .001, .04)
def acorde(ms, s=1., d=.995, br=3500, ab=.012):         # rasgueado
    y = np.zeros(int((s + ab * len(ms)) * SR))
    for i, m in enumerate(ms): x = corda(m, s, d, br); k = int(i * ab * SR); y[k:k + len(x)] += x
    return y / len(ms) ** .6
def marimba(m, s=.5): t = T(s); f = hz(m); return bor(sen(f, t) * np.exp(-t * 9) + .35 * sen(f * 3.98, t) * np.exp(-t * 26) + .12 * sen(f * 9.9, t) * np.exp(-t * 60), .001)
def caixinha(m, s=1.4): t = T(s); f = hz(m); return bor(sen(f, t) * np.exp(-t * 3.2) + .4 * sen(f * 3.01, t) * np.exp(-t * 6) + .18 * sen(f * 6.2, t) * np.exp(-t * 15), .001, .1)
def sino(m, s=1.2, k=4.): t = T(s); f = hz(m); return bor(sum(a * sen(f * r, t) * np.exp(-t * k * q) for r, a, q in ((1, 1, 1), (2.0, .5, 1.4), (2.76, .35, 2), (5.4, .2, 3.4))), .001, .1)
def tapete(ms, s, hi=1600, at=.25): t = T(s); y = sum(saw(hz(m) * d, t, rng.random()) for m in np.atleast_1d(ms) for d in (.994, 1, 1.006)); return bor(nor(filt(y, 90, hi)), at, min(.4, s / 3))
def metal(ms, s, br=2600): t = T(s); y = sum(saw(hz(m) * d * (1 + .004 * np.sin(tau * 5.5 * t)), t, rng.random()) for m in np.atleast_1d(ms) for d in (.995, 1.004)); e = np.minimum(1, t / .035) * np.exp(-t * 1.6); return bor(nor(filt(y, 120, 900) + filt(y, 900, br) * e), .012, .06)
def coro(ms, s, v='a', at=.12): t = T(s); y = sum(saw(hz(m) * d * (1 + .006 * np.sin(tau * (5 + rng.random()) * t + rng.random() * 6)), t, rng.random()) for m in np.atleast_1d(ms) for d in (.992, .998, 1.003, 1.009)); return bor(nor(formante(y, v)), at, min(.5, s / 3))
def assobio(m, s, m0=None): t = T(s); f = hz(m if m0 is None else m0) + (hz(m) - hz(m if m0 is None else m0)) * np.minimum(1, t / .05); f = f * (1 + .008 * np.sin(tau * 5.5 * t) * np.minimum(1, t / .2)); return bor(sen(f, t) + .05 * filt(ru(len(t)), 1500, 5000), .02, .05)
def pulsar(m, s, w=.25, k=5.): t = T(s); return bor(filt(qua(hz(m), t, w), hi=5200) * np.exp(-t * k), .002)
def saxo(m, s, m0=None): t = T(s); f0 = hz(m if m0 is None else m0); f = f0 + (hz(m) - f0) * np.minimum(1, t / .07); f = f * (1 + .011 * np.sin(tau * 5.2 * t) * np.minimum(1, t / .35)); x = saw(f, t) + .4 * qua(f, t, .3); y = espectro(x, lambda w: np.exp(-((w - 620) / 420) ** 2) + .55 * np.exp(-((w - 1500) / 600) ** 2) + .12 * np.exp(-((w - 2900) / 700) ** 2)); return bor(np.tanh(1.6 * nor(y)) + .03 * filt(ru(len(t)), 1800, 6000), .03, .07)
def baixao(m, s=.6): t = T(s); return bor(corda(m, s, .992, 900) * .7 + .6 * sen(hz(m), t) * np.exp(-t * 5), .002, .05)
# ---------- efeitos
def vento(s=.5, a=300, b=2600, k=.5): t = T(s); u = t / s; f = a * (b / a) ** np.sin(np.clip(u / k, 0, 1) * np.pi / 2) if k >= 1 else np.interp(u, [0, k, 1], [a, b, a * .8]); return bor(ruido(f, s, 420) * np.interp(u, [0, k, 1], [0, 1, 0]) ** 1.5, .005, .02)
def sobe(s, v=1.): t = T(s); u = t / s; return (ruido(500 * 12 ** u, s, 500) * .6 + .35 * filt(saw(110 * 8 ** u, t), hi=5000)) * u ** 2.4 * v
def bum(s=1.6, p=34, a=120, d=3.2): t = T(s); return bor(np.tanh(1.8 * sen(p + a * np.exp(-t * 11), t) * np.exp(-t * d)) + .35 * filt(ru(len(t)), hi=1800) * np.exp(-t * 7), .001, .2)
def baque(p=90, s=.28): t = T(s); return bor(np.tanh(1.6 * sen(p * (.7 + .8 * np.exp(-t * 45)), t) * np.exp(-t * 15)) + .4 * filt(ru(len(t)), hi=1300) * np.exp(-t * 42), .0005)
def pedra(f=900, s=.16, g=.5): t = T(s); return bor(sen(f, t) * np.exp(-t * 55) + .6 * sen(f * 2.71, t) * np.exp(-t * 85) + .3 * sen(f * 5.1, t) * np.exp(-t * 130) + g * filt(ru(len(t)), 1500, 9000) * np.exp(-t * 230) + .9 * sen(f * .31, t) * np.exp(-t * 30), .0003)
def estalo(f=520, s=.09): t = T(s); return bor(sen(f * (1 + 1.6 * t / s), t) * np.exp(-t * 26), .001)
def plim(ms=(84, 88, 91), g=.05, s=.5): y = np.zeros(int((s + g * len(ms)) * SR)); [y.__setitem__(slice(int(i * g * SR), int(i * g * SR) + int(s * SR)), y[int(i * g * SR):int(i * g * SR) + int(s * SR)] + sino(m, s, 7)) for i, m in enumerate(ms)]; return y * .6
def errado(s=.5): t = T(s); return bor(filt(qua(116, t) + qua(123, t), hi=2600) * .7, .004, .05)
def tecla(): t = T(.05); f = 1700 + 1500 * rng.random(); return bor(filt(ru(len(t)), f * .6, f * 1.7) * np.exp(-t * 150) + .3 * sen(230, t) * np.exp(-t * 90), .0004)
def bip(m=88, s=.09): return bor(sen(hz(m), T(s)), .003, .01)
def escorrega(a, b, s): t = T(s); u = t / s; f = a * (b / a) ** u * (1 + .015 * np.sin(tau * 7 * t)); return bor(sen(f, t) + .08 * ruido(f, s, 200), .01, .03)
def mola(p=190, s=.5): t = T(s); return bor(sen(p * (1 + .5 * np.sin(tau * 13 * t) * np.exp(-t * 5)) * (1 + t * .7), t) * np.exp(-t * 7), .002)
def descarga(s=2.2): t = T(s); u = t / s; x = ruido(np.interp(u, [0, .2, .7, 1], [500, 1500, 500, 220]), s, 700) * (1 + .4 * np.sin(tau * (9 + 9 * u) * t)); g = sen(np.interp(u, [0, 1], [260, 120]) * (1 + .5 * np.sin(tau * 11 * t)), t) * np.clip((u - .5) * 3, 0, 1) * .5; return bor((x + g) * np.interp(u, [0, .08, .6, 1], [0, 1, .6, 0]), .01, .1)
def foto(): t = T(.5); y = filt(ru(len(t)), 2500) * (np.exp(-t * 90) + .8 * np.where(t > .07, np.exp(-(t - .07) * 110), 0)); return bor(y + .25 * sen(3000 + 5000 * t, t) * np.exp(-t * 7), .0004)
def latido(p=1., s=.2): t = T(s); f = 400 * p * (.6 + .9 * np.exp(-((t - .045) / .05) ** 2)); e = np.minimum(1, t / .006) * np.exp(-np.maximum(0, t - .07) * 28); return bor(np.tanh(2.2 * nor(formante(saw(f, t) + .45 * ru(len(t)), 'x'))) * e, .001, .02)
def apito(s=.5): t = T(s); return bor((sen(2350 * (1 + .03 * np.sign(np.sin(tau * 28 * t))), t) + .25 * filt(ru(len(t)), 2000, 5000)), .008, .03)
def coracao(): return np.concatenate([baque(58, .16), baque(50, .3) * .7])
def arranhao(s=.3): t = T(s); u = t / s; return bor(ruido(500 + 2600 * np.abs(np.sin(u * np.pi * 2.5)), s, 700) * (.4 + .6 * np.abs(np.sin(u * np.pi * 2.5))), .002, .02)
def pifa(s=.9): t = T(s); u = t / s; return bor(filt(saw(420 * (.05 ** u), t) + .5 * qua(300 * (.05 ** u), t), hi=3000) * (1 - u) ** .5, .003, .08)
def caixareg(): t = T(.9); return nor(filt(ru(len(t)), 3000, 11000) * (np.exp(-t * 60) + .7 * np.where(t > .08, np.exp(-(t - .08) * 40), 0)) + .9 * sino(96, .9, 5) + .5 * sino(100, .9, 5))
def splat(): t = T(.4); return bor(filt(ru(len(t)), 300, 2600) * np.exp(-t * 17) * (1 + .5 * np.sin(tau * 40 * t)) + sen(140 * (1 + 1.2 * np.exp(-t * 30)), t) * np.exp(-t * 13), .001)
def trombone(ms, s=.32): return np.concatenate([metal([m], s * (2.4 if i == len(ms) - 1 else 1), 1700) for i, m in enumerate(ms)])
def motor(f, s, g=.5): t = T(s); f = np.broadcast_to(f, t.shape); x = saw(f, t) + .7 * saw(f * .5, t) + .45 * saw(f * 1.5, t, .3) + .25 * saw(f * 2.01, t); return np.tanh(1.3 * filt(x * (1 + g * .3 * filt(ru(len(t)), hi=120) * 6), 160, 6500))
def torcida(s, v='e', n=36, sobe_=1., p=(130, 340)):    # multidão estéreo (2, N)
    t = T(s); u = t / s; y = np.zeros((2, len(t)))
    for i in range(n):
        f = p[0] * (p[1] / p[0]) ** rng.random() * (1 + (sobe_ - 1) * u) * (1 + .02 * np.sin(tau * (3 + 3 * rng.random()) * t + 6 * rng.random())); x = formante(saw(f, t) + .25 * ru(len(t)), v if rng.random() > .25 else 'ae'[i % 2]); a = rng.random() * .18; e = np.clip((u - a) / .12, 0, 1) * np.clip((1 - u) / (.25 + .3 * rng.random()), 0, 1); q = rng.random(); y[0] += x * e * np.cos(q * np.pi / 2); y[1] += x * e * np.sin(q * np.pi / 2)
    y += .1 * np.abs(y).max() * np.stack([filt(ru(len(t)), 500, 4500), filt(ru(len(t)), 500, 4500)]) * np.sin(np.pi * u) ** .5; return y / np.abs(y).max()
def burburinho(s, n=26, v=1.):                          # conversa de fundo
    t = T(s); y = np.zeros((2, len(t)))
    for i in range(n): f = 110 * 2 ** (rng.random() * 1.1) * (1 + .12 * np.sin(tau * (1.2 + 2 * rng.random()) * t + 6 * rng.random())); g = np.clip(np.sin(tau * (2.2 + 2.6 * rng.random()) * t + 6 * rng.random()) + .3, 0, 1) * np.clip(np.sin(tau * (.25 + .3 * rng.random()) * t + 6 * rng.random()) + .4, 0, 1); x = formante(saw(f, t), 'aoeu'[i % 4]) * g; q = rng.random(); y[0] += x * (1 - q); y[1] += x * q
    return y / np.abs(y).max() * v
# ---------- mesa de som
class Mesa:
    def __init__(s, ID, dur=10., sala=.9): s.ID = ID; s.dur = dur; s.N = int(dur * SR); s.b = {k: np.zeros((2, s.N + 4 * SR)) for k in ('mus', 'fx', 'voz', 'rev')}; t = T(sala * 1.6); s.ir = np.stack([filt(ru(len(t)), 250, 6500) * np.exp(-t * 6.9 / sala) for _ in 'ab']); s.ir /= np.sqrt((s.ir ** 2).sum(1, keepdims=True)); s.falas = []; s.bomba = np.ones(s.N + 4 * SR)
    def put(s, x, t, v=1., pan=0., bus='fx', rev=0.):
        x = np.asarray(x); i = int(round(t * SR)); x = np.stack([x * min(1, 1 - pan), x * min(1, 1 + pan)]) if x.ndim == 1 else x
        if i < 0: x = x[:, -i:]; i = 0
        n = min(x.shape[1], s.b[bus].shape[1] - i)
        if n > 0: s.b[bus][:, i:i + n] += x[:, :n] * v; s.b['rev'][:, i:i + n] += x[:, :n] * v * rev
    def mus(s, x, t, v=1., pan=0., rev=0.): s.put(x, t, v, pan, 'mus', rev)
    def pulso(s, t, d=.22, f=.45): i = int(t * SR); n = int(d * SR); s.bomba[i:i + n] = np.minimum(s.bomba[i:i + n], 1 - f + f * np.arange(len(s.bomba[i:i + n])) / n)
    def _le(s, i):
        x, sr = sf.read(f'{AQ}/{s.ID}/vo/{i:02d}.wav'); x = resample_poly(x, SR // sr, 1); x = filt(x, 90); q = int(.01 * SR); r = np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1)); on = r > np.percentile(r, 92) * .045; return x, q, r, on
    def _trechos(s, i, mn=.13):                         # [(início, fim)] em amostras, separados por silêncio maior que mn
        x, q, r, on = s._le(i); id_ = np.flatnonzero(on); g = [[id_[0], id_[0]]]
        for k in id_[1:]:
            if k - g[-1][1] > mn / .01: g.append([k, k])
            else: g[-1][1] = k
        f = [np.sqrt((r[a:b + 1] ** 2).mean()) for a, b in g]; mx = max(f)   # tira respiração e chiado nas pontas
        while len(g) > 1 and (g[-1][1] - g[-1][0] < 15 or f[-1] < .3 * mx) and g[-1][0] - g[-2][1] > 12: g.pop(); f.pop()
        while len(g) > 1 and g[0][1] - g[0][0] < 9 and g[1][0] - g[0][1] > 11: g.pop(0); f.pop(0)
        return x, [(max(0, a * q - int(.03 * SR)), min(len(x), (b + 1) * q + int(.05 * SR))) for a, b in g]
    def _trata(s, y, db=-17.):
        y = y + .3 * filt(y, 2600, 6500); r = np.sqrt((y ** 2).mean()); y = y * 10 ** (db / 20) / (r + 1e-9); return np.tanh(y * 1.5) / 1.5
    def voz(s, i, t, max=None, v=1., rev=.05, pausa=.09, db=-17.):
        x, g = s._trechos(i); z = np.zeros(int(pausa * SR)); y = np.concatenate([p for k, (a, b) in enumerate(g) for p in ((z,) if k else ()) + (bor(x[a:b], .004, .012),)]); d = len(y) / SR
        if max and d > max: y = estica(y, d / max)
        s.put(s._trata(y, db), t, v, 0, 'voz', rev); s.falas.append((round(t, 2), round(t + len(y) / SR, 2), i)); return t + len(y) / SR
    def pedacos(s, i, cortes, ts, v=1., rev=.05, db=-17., vel=None):   # corta a fala nos instantes dados (s) e põe cada pedaço no seu lugar
        x = s._le(i)[0]; c = [0] + [int(k * SR) for k in cortes] + [len(x)]
        for j, t in enumerate(ts): y = bor(x[c[j]:c[j + 1]], .006, .025); y = estica(y, vel[j]) if vel and vel[j] != 1 else y; s.put(s._trata(y, db), t, v, 0, 'voz', rev); s.falas.append((round(t, 2), round(t + len(y) / SR, 2), i))
    def partes(s, i, ts, v=1., rev=.05, mn=.05, db=-17.):   # uma palavra em cada instante
        x, g = s._trechos(i, mn)
        while len(g) > len(ts): k = int(np.argmin([g[j + 1][0] - g[j][1] for j in range(len(g) - 1)])); g[k:k + 2] = [(g[k][0], g[k + 1][1])]
        assert len(g) == len(ts), (s.ID, i, len(g), 'trechos'); [(s.put(s._trata(bor(x[a:b], .004, .02), db), t, v, 0, 'voz', rev), s.falas.append((round(t, 2), round(t + (b - a) / SR, 2), i))) for (a, b), t in zip(g, ts)]
    def fecha(s, mus=-19.5, fx=-19., voz=1., rev=1., fim=.12, abaixa=.62):   # mus e fx: nível médio desejado, em dB, nos trechos em que tocam
        def g(b, alvo): y = s.b[b][:, :s.N]; q = np.sqrt((y[:, :s.N // 2400 * 2400].reshape(2, -1, 2400) ** 2).mean((0, 2))); a = q[q > .003]; return 10 ** (alvo / 20) / np.sqrt((a ** 2).mean() + 1e-12) if len(a) else 1.
        gm = g('mus', mus); gf = g('fx', fx); e = np.sqrt(filt((s.b['voz'] ** 2).sum(0), hi=9) .clip(0)); k = np.clip(e / .09, 0, 1); k = np.maximum(k, np.roll(k, -int(.04 * SR))); rv = np.stack([fftconvolve(s.b['rev'][c], s.ir[c])[:s.b['rev'].shape[1]] for c in (0, 1)])
        x = s.b['mus'] * gm * s.bomba * (1 - abaixa * k) + s.b["fx"] * gf * (1 - .58 * k) + s.b['voz'] * voz + rv * rev * (gm + gf) / 2 * (1 - .3 * k); x = x[:, :s.N]; x = np.stack([filt(c, 28) for c in x]); n = int(fim * SR); x[:, -n:] *= np.linspace(1, 0, n); x = np.tanh(x * 1.1) / 1.1; x *= .89 / np.abs(x).max(); sf.write(f'{AQ}/{s.ID}/trilha.wav', x.T, SR, subtype='PCM_16'); q = lambda b: 20 * np.log10(np.sqrt((s.b[b][:, :s.N] ** 2).mean()) + 1e-9); print(s.ID, 'ganho mus %.1f fx %.1f dB' % (20 * np.log10(gm), 20 * np.log10(gf)), 'falas', s.falas)
def estica(y, r):
    with tempfile.TemporaryDirectory() as d: sf.write(d + '/a.wav', y, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-af', f'atempo={min(r, 1.6):.4f}', d + '/b.wav'], check=True); return sf.read(d + '/b.wav')[0]
