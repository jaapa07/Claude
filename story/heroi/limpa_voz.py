# limpa_voz.py EP : corta cliques e sons soltos depois do fim da fala (silêncio longo + som curtinho no final)
import soundfile as sf, numpy as np, glob, sys
for f in sorted(glob.glob(f'{sys.argv[1]}/vo/line*.wav')):
    x, r = sf.read(f); h = int(r * .05); m = x if x.ndim == 1 else x.mean(1)
    v = [np.sqrt((m[i:i + h] ** 2).mean()) > .012 for i in range(0, len(m), h)] + [False]
    g, s = [], None
    for i, b in enumerate(v):
        if b and s is None: s = i
        if not b and s is not None:
            if g and s - g[-1][1] < 6: g[-1][1] = i
            else: g.append([s, i])
            s = None
    cut = False
    while len(g) > 1:
        gap, blip = (g[-1][0] - g[-2][1]) * .05, (g[-1][1] - g[-1][0]) * .05
        if (blip <= .26 and gap >= .3) or (blip <= .5 and gap >= .9): g.pop(); cut = True
        else: break
    end = int((g[-1][1] * .05 + .12) * r) if g else len(x)
    if cut and end < len(x):
        x = x[:end]; k = int(.05 * r); x[-k:] *= np.linspace(1, 0, k) if x.ndim == 1 else np.linspace(1, 0, k)[:, None]
        print(f, 'cortado em', round(end / r, 2)); sf.write(f, x, r)
