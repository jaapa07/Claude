"""v2_scripts.py [--fake] : writes script.json (and with --fake a placeholder timing.js) for the three V2 ads.
VOICE=chatterbox uses the Chatterbox takes (vo_cb/texts.json maps each wav to the text it speaks)."""
import json, os, sys
S = "/tmp/claude-0/s/260327137492/scratchpad"
CB = os.environ.get("VOICE") == "chatterbox"
VO = S + ("/vo_cb" if CB else "/vo")
SUB = {"I-A?": "IA?", "I-A": "IA", "I-A.": "IA:", "duzentos e oitenta e nove": "289", "Quarenta e quatro": "44",
       "dois,": "2,", "dois.": "2.", "trinta": "30", "três dê.": "3D.", "chat gê pê tê": "ChatGPT", "tchat gê pê tê": "ChatGPT", "í-á?": "IA?", "í-á.": "IA:", "Clóde,": "Claude,", "prómpiti,": "prompt,", "prómpiti": "prompt", "prómpti": "prompt", "frêime.": "frame.", "freime.": "frame.", "tôquen": "token", "IA.": "IA:", "chat GPT,": "ChatGPT,", "chat GPT": "ChatGPT", "já": None}
def pairs(spoken):
    toks = spoken.split(); out = []; i = 0
    while i < len(toks):
        for n in (5, 4, 3, 2, 1):
            g = " ".join(toks[i:i + n])
            if g in SUB:
                if SUB[g] is None: out[-1][1] += " " + g
                else: out.append([SUB[g], g])
                i += n; break
        else: out.append([toks[i], toks[i]]); i += 1
    return out
jobs = json.load(open(VO + "/texts.json")) if CB else {j["out"].split("/")[-1]: j["text"] for f in ["all", "redo2", "redo3", "v2", "v2b", "v2c"] for j in json.load(open(f"{VO}/{f}.json"))}
ADS = {"comercial-v2-1-custos": ["d1", "d2", "d3", "d4", "d6", "d5c", "c1", "e3", "c5"],
       "comercial-v2-2-sprites": ["f1", "f2", "f3b", "f4", "f6", "f5", "c1", "e3", "c7"],
       "comercial-v2-3-iniciantes": ["g1b", "g2a", "g3b", "g6", "g4", "g5", "c1", "e3", "c5"]}
for folder, names in ADS.items():
    L = [{"wav": n + ".wav", "words": pairs(jobs[n + ".wav"])} for n in names]
    json.dump({"lead": .35, "gaps": [.45, .45, .35, .45, .45, .6, .12, .3], "wav_dir": VO, "asr": VO + "/asr.json", "lines": L},
              open(folder + "/script.json", "w"), ensure_ascii=False, indent=1)
    print(folder, " | ".join(" ".join(d for d, _ in l["words"]) for l in L))
    if "--fake" in sys.argv:
        t = .35; lines = []
        for l in L:
            ws = []
            for d, _ in l["words"]: ws.append({"w": d, "s": round(t, 2), "e": round(t + .28, 2)}); t += .3
            lines.append({"text": " ".join(d for d, _ in l["words"]), "words": ws}); t += .35
        open(folder + "/timing.js", "w").write("window.TIMING=" + json.dumps({"lines": lines}, ensure_ascii=False) + ";")
