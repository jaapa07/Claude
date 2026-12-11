"""Gera a dublagem pt-BR das histórias com o VoiceStudio (API local, motor OmniVoice).
uso: python3 tools/voice_vs.py [dragao farol gota]   (com o VoiceStudio rodando em http://127.0.0.1:3900)
saída: public/voice/<historia>/<id>.mp3 + manifest.json (duração de cada fala) e um relatório de sobreposição.
As vozes são desenhadas por atributos (instruct) com semente fixa: a mesma voz em todas as falas do personagem.
"""
import json, os, subprocess, sys, urllib.request, uuid

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900")

def post_form(fields):
    b = uuid.uuid4().hex; body = b""
    for k, v in fields.items():
        body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    body += f"--{b}--\r\n".encode()
    req = urllib.request.Request(URL + "/generate", data=body, headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    with urllib.request.urlopen(req, timeout=1800) as r: return r.read()

def dur(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout)

for sid in (sys.argv[1:] or ["dragao", "farol", "gota"]):
    spec = json.load(open(os.path.join(ROOT, "public", "stories", sid + ".json"), encoding="utf-8"))
    out = os.path.join(ROOT, "public", "voice", sid); os.makedirs(out, exist_ok=True)
    man = {}
    for ln in spec["lines"]:
        v = spec["voices"][ln["who"]]; mp3 = os.path.join(out, ln["id"] + ".mp3")
        if os.path.exists(mp3) and not os.environ.get("FORCE"): man[ln["id"]] = round(dur(mp3), 3); continue
        wav = post_form({"text": ln.get("say", ln["text"]), "language": "pt", "instruct": v["instruct"], "seed": ln.get("seed", v["seed"]), "speed": ln.get("speed", v.get("speed", 1.0)), **({"num_step": ln["num_step"]} if ln.get("num_step") else {})})
        tmp = mp3 + ".wav"; open(tmp, "wb").write(wav)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "1", "-b:a", "160k", mp3], check=True)
        os.remove(tmp); man[ln["id"]] = round(dur(mp3), 3)
        print(f'{sid}/{ln["id"]:3s} {man[ln["id"]]:5.2f}s @{ln["at"]:5.2f} fim={ln["at"] + man[ln["id"]]:5.2f}  {ln["text"]}', flush=True)
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    lines = sorted(spec["lines"], key=lambda l: l["at"])
    for a, b in zip(lines, lines[1:]):
        end = a["at"] + man[a["id"]]
        if end > b["at"] - 0.1: print(f'  ATENÇÃO {sid}: {a["id"]} termina em {end:.2f}s e {b["id"]} começa em {b["at"]:.2f}s')
    last = lines[-1]; print(f'  {sid}: última fala termina em {last["at"] + man[last["id"]]:.2f}s')
