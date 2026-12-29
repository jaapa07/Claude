"""Ferramentas comuns do áudio: notas em MIDI tocadas pelo FluidSynth, filtros, envelopes e gravação em OGG.

Timbres: FluidR3 GM (Frank Wen, licença MIT). Nada foi baixado de bancos de sons: as músicas são compostas aqui e os
efeitos são sintetizados em numpy.
"""
import os, re, subprocess, tempfile
import numpy as np, mido, soundfile as sf
from scipy import signal

TAXA = 44100
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SAIDA = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
SEMITOM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
PROG = {'piano': 0, 'celesta': 8, 'caixinha': 10, 'vibrafone': 11, 'marimba': 12, 'orgao': 19, 'violoncelo': 42, 'contrabaixo': 43, 'tremolo': 44, 'pizz': 45, 'harpa': 46,
        'timpano': 47, 'cordas': 48, 'cordas2': 49, 'coro': 52, 'vozes': 53, 'trompete': 56, 'trombone': 57, 'trompa': 60, 'metais': 61, 'oboe': 68, 'flauta': 73, 'pan': 75, 'garrafa': 76,
        'shakuhachi': 77, 'shamisen': 106, 'koto': 107, 'sino': 14, 'taiko': 116, 'inverso': 119, 'pad': 89, 'vidro': 98, 'bateria': -48}


def nota(n):
    """'F#4' -> 66."""
    k = re.match(r'([A-G])([#b]?)(-?\d)$', n)
    return SEMITOM[k[1]] + {'#': 1, 'b': -1, '': 0}[k[2]] + 12 * (int(k[3]) + 1)


class Peca:
    """Uma música: canais, notas escritas por compasso e expressão."""

    def __init__(self, bpm, compassos, semente=7, tempos=4):
        self.bpm, self.n, self.tempos = bpm, compassos, tempos
        self.canais, self.ev, self.rng = {}, [], np.random.default_rng(semente)

    def canal(self, nome, timbre, vol=100, pan=64, eco=40):
        c = 9 if timbre == 'bateria' else [k for k in range(16) if k != 9 and k not in [v[0] for v in self.canais.values()]][0]
        self.canais[nome] = (c, PROG[timbre], vol, pan, eco); return nome

    def poe(self, nome, t, dur, notas, vel=80, solta=0.94, jeito=1.0):
        """Notas em um tempo absoluto (em batidas). `jeito`: quanto a mão humana se atrasa."""
        c = self.canais[nome][0]
        for i, n in enumerate(notas if isinstance(notas, (list, tuple)) else [notas]):
            k = nota(n) if isinstance(n, str) else n; d = float(self.rng.normal(0, 0.007) * jeito) + 0.004 * i * jeito; v = int(np.clip(vel + self.rng.normal(0, 3.5) * jeito, 8, 126))
            a = max(t + d * self.bpm / 60, 0.0); self.ev.append((a, 1, mido.Message('note_on', channel=c, note=k, velocity=v))); self.ev.append((a + dur * solta, 0, mido.Message('note_off', channel=c, note=k, velocity=0)))

    def linha(self, nome, compasso, texto, vel=80, solta=0.96, oitava=0, jeito=1.0, acento=0):
        """Melodia: 'A4:1.5 D5:.5 -:1 F5+A5:2'. Compassos separados por |, a partir de 1."""
        for i, bar in enumerate(texto.split('|')):
            t = (compasso - 1 + i) * self.tempos
            for p in bar.split():
                n, d = p.split(':'); d = float(d)
                if n != '-': self.poe(nome, t, d, [nota(q) + 12 * oitava for q in n.split('+')], vel + (acento if abs(t - round(t / self.tempos) * self.tempos) < 1e-6 else 0), solta, jeito)
                t += d
            sobra = t - (compasso - 1 + i + 1) * self.tempos
            assert abs(sobra) < 1e-6, ('compasso torto', nome, compasso + i, sobra)

    def grade(self, nome, compasso, desenho, notas, vel=90, passo=0.25, dur=0.22, vezes=1):
        """Percussão em grade: cada letra é um golpe. `notas`: letra -> (nota, força)."""
        d = desenho.replace(' ', '')
        for r in range(vezes):
            for i, ch in enumerate(d):
                if ch in notas: n, f = notas[ch]; self.poe(nome, (compasso - 1) * self.tempos + (r * len(d) + i) * passo, dur, n, int(vel * f), 1.0, 0.6)

    def onda(self, nome, cc, pontos):
        """Curva de um controle: [(batida, valor), ...]."""
        c = self.canais[nome][0]
        for (t0, v0), (t1, v1) in zip(pontos, pontos[1:]):
            q = max(int((t1 - t0) * 6), 1)
            for i in range(q): self.ev.append((t0 + (t1 - t0) * i / q, -1, mido.Message('control_change', channel=c, control=cc, value=int(np.clip(v0 + (v1 - v0) * i / q, 0, 127)))))

    def pedal(self, nome, de, ate, cada=4):
        c = self.canais[nome][0]; t = (de - 1) * self.tempos
        while t < ate * self.tempos: self.ev.append((t + 0.06, -1, mido.Message('control_change', channel=c, control=64, value=100))); self.ev.append((t + cada - 0.04, -1, mido.Message('control_change', channel=c, control=64, value=0))); t += cada

    def grava_mid(self, arq, voltas):
        m = mido.MidiFile(ticks_per_beat=480); f = mido.MidiTrack(); m.tracks.append(f); f.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm))); ini = []
        for c, prog, vol, pan, eco in self.canais.values():
            if prog >= 0: ini.append(mido.Message('program_change', channel=c, program=prog))
            else: ini.append(mido.Message('program_change', channel=c, program=-prog))
            for cc, v in ((7, vol), (10, pan), (91, eco), (11, 127)): ini.append(mido.Message('control_change', channel=c, control=cc, value=v))
        todos = [(0.0, -2, q) for q in ini]; tam = self.n * self.tempos
        for v in range(voltas): todos += [(t + v * tam, o, q) for t, o, q in self.ev]
        antes = 0
        for t, o, q in sorted(todos, key=lambda x: (x[0], x[1])):
            k = round(t * 480); f.append(q.copy(time=k - antes)); antes = k
        f.append(mido.Message('note_off', channel=0, note=0, velocity=0, time=480 * 8)); m.save(arq)

    def toca(self, voltas=3, sala=0.72, eco=0.55, ganho=0.42):
        """Toca a peça `voltas` vezes seguidas; `laco` depois corta a volta do meio."""
        with tempfile.TemporaryDirectory() as d:
            self.grava_mid(d + '/a.mid', voltas); fluid(d + '/a.mid', d + '/a.wav', sala, eco, ganho); x, _ = sf.read(d + '/a.wav', always_2d=True)
        return x

    def laco(self, x, cola=0.012):
        """A volta do meio: o eco do fim já cai no começo. A primeira fatia nasce da continuação do fim, então não há estalo na emenda."""
        tam = round(self.n * self.tempos * 60 / self.bpm * TAXA); y = x[tam:tam * 2].copy(); f = int(cola * TAXA); w = np.linspace(0, 1, f)[:, None]; y[:f] = x[tam * 2:tam * 2 + f] * (1 - w) + y[:f] * w; return y


def fluid(mid, wav, sala=0.72, eco=0.55, ganho=0.42):
    subprocess.run(['fluidsynth', '-ni', '-q', '-r', str(TAXA), '-g', str(ganho), '-o', 'synth.reverb.active=1', '-o', 'synth.reverb.room-size=%g' % sala, '-o', 'synth.reverb.damp=0.35', '-o', 'synth.reverb.level=%g' % eco,
                    '-o', 'synth.reverb.width=0.9', '-o', 'synth.chorus.active=0', '-o', 'synth.polyphony=512', '-O', 'float', '-T', 'wav', '-F', wav, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def gm(notas, seg, sala=0.6, eco=0.4, vol=110):
    """Um punhado de notas soltas em um som mono de `seg` segundos: [(instrumento, começo, duração, 'A4', força)]."""
    p = Peca(60, max(int(np.ceil(seg / 4)) + 1, 2)); q = {}
    for ins, t, d, n, v in notas:
        if ins not in q: q[ins] = p.canal(ins, ins, vol, 64, 60)
        p.poe(q[ins], t, d, n, v, 1.0, 0.0)
    x = p.toca(1, sala, eco, 0.7)[:int(seg * TAXA)]; x = x.mean(1); return np.pad(x, (0, max(int(seg * TAXA) - len(x), 0)))


# ---------------------------------------------------------------- filtros e medidas
def filtra(x, tipo, f, ordem=2):
    sos = signal.butter(ordem, np.asarray(f) / (TAXA / 2), tipo, output='sos'); return signal.sosfilt(sos, x, axis=0)


def prateleira(x, f, db, alta=True):
    """Realça ou abafa acima (ou abaixo) de `f`."""
    y = filtra(x, 'highpass' if alta else 'lowpass', f, 1); return x + y * (10 ** (db / 20) - 1)


def aperta(x, limiar=0.35, razao=2.5, ataque=0.012, solta=0.18):
    """Compressor suave: segura os picos sem achatar a música."""
    from numba import njit
    @njit(cache=False)
    def env(a, ka, ks):
        y = np.empty(len(a)); e = 0.0
        for i in range(len(a)): k = ka if a[i] > e else ks; e += (a[i] - e) * k; y[i] = e
        return y
    n = np.abs(x).max(1) if x.ndim > 1 else np.abs(x); e = env(n, 1 - np.exp(-1 / (ataque * TAXA)), 1 - np.exp(-1 / (solta * TAXA))); g = np.where(e > limiar, (e / limiar) ** (1 / razao - 1), 1.0); return x * (g[:, None] if x.ndim > 1 else g)


def teto(x, t=0.89): return np.tanh(x / t * 0.98) * t if np.abs(x).max() > t else x


def volume(x):
    """Volume percebido (LUFS), medido pelo ffmpeg."""
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', x, TAXA); r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', d + '/a.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    k = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); return float(k[-1]) if k else -70.0


def grava(rel, x, qualidade=3.0):
    """Grava em OGG Vorbis dentro de audio/."""
    a = os.path.join(SAIDA, rel + '.ogg'); os.makedirs(os.path.dirname(a), exist_ok=True)
    with tempfile.TemporaryDirectory() as d: sf.write(d + '/a.wav', np.clip(x, -1, 1), TAXA, subtype='PCM_16'); subprocess.run(['oggenc', '-Q', '-q', str(qualidade), '--discard-comments', '-o', a, d + '/a.wav'], check=True)
    return os.path.getsize(a)
