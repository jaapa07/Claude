"""farts.py : one list of farts -> farts.js (the film: body jolt, green cloud, PUM!) and the fart sounds in sfx.json,
so picture and sound use the same times. Run after voice.py (it reads timing.js), before sound.py.
FARTS: (line, word, nth occurrence, offset s, size). Size < 0.5 is a short "pum", < 1.2 medium, above that the big one."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
FARTS = [
    (3, "Pequeno", 0, -0.25, 0.35),
    (5, "outro", 0, -0.1, 0.5), (5, "outro", 1, -0.1, 0.7),
    (8, "range", 0, 0.45, 0.45),
    (9, "um", 0, 0.25, 0.8),
    (10, "três", 1, 0.2, 0.4), (10, "metralhadora", 0, 0.0, 0.4), (10, "metralhadora", 0, 0.2, 0.4), (10, "metralhadora", 0, 0.4, 0.45), (10, "metralhadora", 0, 0.62, 0.5),
    (12, "lugar", 0, 0.35, 0.35),
    (13, "passo", 0, 0.0, 0.4), (13, "peido", 0, 0.05, 0.6),
    (14, "Pum", 0, 0.0, 0.45), (14, "Pum", 1, 0.0, 0.45), (14, "Pum", 2, 0.0, 0.5), (14, "desfile", 0, 0.3, 0.35),
    (15, "desvia", 0, 0.0, 0.4),
    (21, "todos", 0, 0.35, 1.6),
    (26, "para", 0, 0.45, 0.9),
]
T = json.loads(re.search(r"window\.TIMING = (.*);", open(os.path.join(HERE, "timing.js"), encoding="utf-8").read()).group(1))
norm = lambda s: re.sub(r"[^\w]", "", s.lower())
def at(li, word, n, off):
    k = 0
    for w in T["lines"][li]["words"]:
        if norm(w["w"]) == norm(word):
            if k == n: return round(w["s"] + off, 3)
            k += 1
    raise SystemExit(f'"{word}" #{n} is not in line {li}: {T["lines"][li]["text"]}')
out = sorted(({"t": at(li, wd, n, off), "k": k} for li, wd, n, off, k in FARTS), key=lambda f: f["t"])
open(os.path.join(HERE, "farts.js"), "w", encoding="utf-8").write("window.FARTS = " + json.dumps(out) + ";\n")
spec = json.load(open(os.path.join(HERE, "sfx_base.json"), encoding="utf-8"))
kind = lambda k: "fart_s" if k < 0.5 else "fart_m" if k < 1.2 else "fart_big"
spec["sfx"] = spec.get("sfx", []) + [{"at": f["t"], "type": kind(f["k"]), "vol": round(min(1.0, 0.55 + 0.3 * f["k"]), 2)} for f in out]
json.dump(spec, open(os.path.join(HERE, "sfx.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "farts:", ", ".join(f'{f["t"]:.2f}' for f in out))
