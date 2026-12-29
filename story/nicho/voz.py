"""voz.py [pasta ...] : grava as falas de falas.json (Chatterbox, licença MIT) em nicho/PASTA/vo/NN.wav. Carrega o modelo uma vez só; até 3 tomadas por fala, conferidas pelo faster-whisper."""
import sys, os, json, re, subprocess, time, torch, torchaudio
R = os.path.dirname(os.path.abspath(__file__)); F = json.load(open(R + '/falas.json')); V = F.pop('vozes'); FW = os.environ.get('FW', 'python3')
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
OUV = subprocess.Popen([FW, '-u', '-c', """
import sys, soundfile as sf, numpy as np
from math import gcd
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8')
for p in sys.stdin:
    a, sr = sf.read(p.strip()); g = gcd(16000, sr); s, _ = M.transcribe(resample_poly(a, 16000 // g, sr // g).astype(np.float32), language='pt'); print(' '.join(x.text.strip() for x in s).replace(chr(10), ' '), flush=True)"""], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
def ouve(p): OUV.stdin.write(p + '\n'); OUV.stdin.flush(); return OUV.stdout.readline().strip()
N = {'280': 'duzentos e oitenta', '1%': 'um por cento', '3.000': 'três mil', '3000': 'três mil', '10.000': 'dez mil', '10000': 'dez mil', '8': 'oito', '12': 'doze', '4,50': 'quatro e cinquenta', '22h47': 'vinte e duas e quarenta e sete', '60': 'sessenta', '27': 'vinte e sete', '9': 'nove', '10': 'dez', '11': 'onze', '50': 'cinquenta', '2': 'dois', '3': 'três', '20': 'vinte', '7': 'sete', '14': 'catorze', '37': 'trinta e sete', '400': 'quatrocentos', '19': 'dezenove', '17': 'dezessete', '59': 'cinquenta e nove', '2014': 'dois mil e catorze', '2009': 'dois mil e nove'}
def norm(s):
    s = s.lower()
    for k in sorted(N, key=len, reverse=True): s = re.sub(r'(?<![\d.,])' + re.escape(k) + r'(?![\d])', N[k], s)
    return re.sub(r'[^\w ]', '', s)
for part in (sys.argv[1:] or F):
    os.makedirs(f'{R}/{part}/vo', exist_ok=True)
    for i, (vz, txt, must) in enumerate(F[part]):
        out = f'{R}/{part}/vo/{i:02d}.wav'
        if os.path.exists(out): continue
        v = V[vz]; tk = []; t0 = time.time()
        for k in range(3):
            torch.manual_seed(100 + 17 * i + k); kw = {'audio_prompt_path': f"{R}/../heroi/ref/{v['ref']}"} if v['ref'] else {}
            w = m.generate(txt, language_id='pt', exaggeration=v['ex'] + [0, .1, -.05][k], cfg_weight=.5, **kw); p = f'{R}/{part}/vo/_t{i:02d}_{k}.wav'; torchaudio.save(p, w.cpu(), m.sr); r = ouve(p); ok = all(norm(x) in norm(r) for x in must) and len(norm(r).split()) <= len(norm(txt).split()) * 1.3 + 2; tk.append((ok, p, r))
            if ok: break
        ok, p, r = next((x for x in tk if x[0]), tk[0]); pt = v['pitch']; sr = m.sr; af = f"asetrate={int(sr * pt)},aresample={sr},atempo={v['tempo'] / pt:.4f}"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', af + ',silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', out], check=True)
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout); print(f"{part} {i} {'OK' if ok else '--'} {d:.2f}s ({time.time() - t0:.0f}s, {len(tk)} tomadas) {r}", flush=True)
        for _, q, _ in tk: os.remove(q)
print('FIM', flush=True)
