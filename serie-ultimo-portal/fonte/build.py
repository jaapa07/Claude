# Build timeline + audio mix (voice + synthesized music + sfx) for one episode.
import sys, json, re, numpy as np, soundfile as sf
from beats import EP
ep = int(sys.argv[1]); SR = 24000
META = {1: ("DRAGÃO", "DIA 2 AMANHÃ", 6, 7, "hand6", 0.45),
        2: ("ROXO", "DIA 3 AMANHÃ", 5, 6, "hand5", 0.35),
        3: ("LUA", "DIA 4 AMANHÃ", 4, 5, "hand4", 0.35),
        4: ("SALVA OU SAI?", "DIA 5 AMANHÃ", 3, 4, "hand3", 0.35),
        5: ("PORTAL", "DIA 6 AMANHÃ", 2, 3, "hand2", 0.4),
        6: ("VOLTAR", "DIA 7 AMANHÃ", 1, 2, "hand_2_1", 0.4), 7: ("TEMPORADA 2", "EM BREVE", 0, 1, "hand_1_0", 0.4),
        11: ("GELO", "DIA 2 AMANHÃ", 6, 7, "lia_hand_7_6", 0.4), 12: ("LIA", "DIA 3 AMANHÃ", 5, 6, "lia_hand_6_5", 0.4),
        13: ("FOTO", "DIA 4 AMANHÃ", 4, 5, "lia_hand_5_4", 0.4), 14: ("LIVRO", "DIA 5 AMANHÃ", 3, 4, "lia_hand_4_3", 0.4),
        15: ("QUEM FICA?", "DIA 6 AMANHÃ", 2, 3, "lia_hand_3_2", 0.4), 16: ("MENTIRA", "DIA 7 AMANHÃ", 1, 2, "lia_hand_2_1", 0.4),
        17: ("TEMPORADA 3", "EM BREVE", 0, 1, "lia_hand_1_0", 0.4)}
SEASON, DIA = (2, ep - 10) if ep > 10 else (1, ep)
word, nxt, num, start_num, swap_shot, swap_k = META[ep]
EXTRA = {"title": 0.5, "riddle1": 0.8, "riddle2": 0.8, "riddle3": 0.8, "riddle3_answer": 0.6, "hand3": 0.7, "hand2": 0.7, "hospital_girl": 0.6, "creature_shield": 0.4, "riddle1_answer": 0.6, "riddle2_answer": 0.6, "dragon_eye2": 0.4,
         "hand6": 0.7, "hand5": 0.7, "hand4": 0.7, "creature_purple": 0.4, "king_unmask": 0.6, "moon_fall": 0.6,
         "outro": 1.6, "shatter": 0.4, "worm_burst": 0.5, "dragon_eye": 0.4, "door_open": 0.4}
IMPACT = {"worm_burst", "golem", "riddle1_answer", "riddle2_answer", "dragon_eye2", "creature_purple", "king_unmask",
          "moon_fall", "hand6", "hand5", "hand4", "hand3", "hand2", "hydra", "riddle3_answer", "clash", "creature_shield", "shadow_dragon", "hospital", "title", "shatter", "worm", "king_attack"}
beats = EP[ep]; auds = []
for i in range(len(beats)):
    import subprocess, os; os.makedirs("fast", exist_ok=True); fo = f"fast/e{ep}_{i:02d}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"aud/e{ep}_{i:02d}.wav", "-af", "atempo=1.1", "-ar", str(SR), fo], check=True)
    a, sr = sf.read(fo, dtype="float32"); assert sr == SR; auds.append(a)
gaps = []
for (shot, _), a in zip(beats, auds):
    g = 0.15 + EXTRA.get(shot, 0)
    if shot.endswith("_timer") or shot.startswith("rt_"): g = 2.6
    if shot.startswith("rq_"): g += 0.8
    if shot.startswith("ra_") or shot.startswith("hand_") or shot.startswith("lia_hand_"): g += 0.6
    gaps.append(g)
total = 0.15 + sum(len(a) / SR for a in auds) + sum(gaps)
if total < 88:  # breathe a little more, but keep pace
    add = min(0.4, (88 - total) / len(gaps)); gaps = [g + add for g in gaps]
tl = []; t = 0.15; voice_events = []
for (shot, text), a, g in zip(beats, auds, gaps):
    d = len(a) / SR; s = t; e = t + d + g
    words = text.split(); groups = [" ".join(words[i:i + 3]).upper() for i in range(0, len(words), 3)]
    tot = sum(len(x) for x in groups); acc = s; caps = []
    for gr in groups:
        dd = d * len(gr) / tot; caps.append([round(acc, 3), round(acc + dd, 3), gr]); acc += dd
    caps[-1][1] = round(e, 3)
    tl.append({"s": round(s, 3), "e": round(e, 3), "shot": shot, "caps": caps}); voice_events.append((s, a)); t = e
TOTAL = t + 0.3; tl[0]["s"] = 0; tl[-1]["e"] = round(TOTAL + 1, 3)
N = int(TOTAL * SR) + SR
voice = np.zeros(N, np.float32)
for s, a in voice_events:
    i = int(s * SR); voice[i:i + len(a)] += a
# ---------- music (original synth): dark minor progression ----------
tt = np.arange(N) / SR
def note(f): return 440 * 2 ** ((f - 69) / 12)
prog = [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [40, 47, 52, 56]]  # Am F Dm E
music = np.zeros(N, np.float32); bar = 6.0
for k in range(int(TOTAL / bar) + 2):
    ch = prog[k % 4]; i0 = int(k * bar * SR); i1 = min(N, int((k + 1) * bar * SR) + SR)
    if i0 >= N: break
    seg = tt[i0:i1] - k * bar; env = np.clip(seg / 1.5, 0, 1) * np.clip((bar + 1 - seg) / 1.5, 0, 1)
    for m in ch:
        f = note(m)
        music[i0:i1] += (0.5 * np.sin(2 * np.pi * f * seg) + 0.25 * np.sin(2 * np.pi * f * 1.003 * seg) + 0.12 * np.sin(4 * np.pi * f * seg)) * env * 0.12
music += 0.18 * np.sin(2 * np.pi * 55 * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.1 * tt))
# heartbeat pulse, intensity grows over the episode
for b0 in np.arange(1.0, TOTAL, 0.8):
    i = int(b0 * SR); L = int(0.35 * SR)
    if i + L >= N: break
    seg = np.arange(L) / SR; thump = np.sin(2 * np.pi * (60 - 30 * seg) * seg) * np.exp(-seg * 14)
    music[i:i + L] += thump * (0.25 + 0.35 * b0 / TOTAL)
# arpeggio sparkle (music-box) for mystery
for k, b0 in enumerate(np.arange(0.4, TOTAL, 0.4)):
    ch = prog[int(b0 / bar) % 4]; f = note(ch[k % 4] + 24); i = int(b0 * SR); L = int(0.5 * SR)
    if i + L >= N: break
    seg = np.arange(L) / SR; music[i:i + L] += 0.05 * np.sin(2 * np.pi * f * seg) * np.exp(-seg * 6)
music /= np.max(np.abs(music)) + 1e-9
# ---------- sfx ----------
rng = np.random.default_rng(ep); sfx = np.zeros(N, np.float32)
for b in tl[1:]:
    i = int(b["s"] * SR); L = int(0.4 * SR)
    if i + L >= N: continue
    seg = np.arange(L) / SR; n = rng.standard_normal(L).astype(np.float32)
    n = np.convolve(n, np.ones(12) / 12, "same"); env = np.sin(np.pi * seg / 0.4) ** 2
    sfx[i - L // 2:i + L // 2] += n * env * 0.25
    if b["shot"] in IMPACT or b["shot"].startswith(("ra_", "hand_", "lia_hand_")) or b["shot"] in ("guardian_end", "fall", "ice_crack", "architect_crack", "creature_glow", "sky_eye", "golem_ice", "new_kid", "girl_wake"):
        L2 = int(1.6 * SR); seg = np.arange(L2) / SR
        if i + L2 < N:
            boom = np.sin(2 * np.pi * (110 * np.exp(-seg * 2.5) + 35) * seg) * np.exp(-seg * 2.2)
            noise = rng.standard_normal(L2) * np.exp(-seg * 9) * 0.3
            sfx[i:i + L2] += (boom + noise).astype(np.float32) * 0.9
# riser into the outro
o = [b for b in tl if b["shot"] == "outro"][0]; L = int(2.0 * SR); i = int(o["s"] * SR) - L
seg = np.arange(L) / SR; sfx[i:i + L] += (rng.standard_normal(L) * (seg / 2.0) ** 2 * 0.3 + np.sin(2 * np.pi * (200 + 600 * seg / 2) * seg) * (seg / 2) * 0.15).astype(np.float32)
# duck music under voice
env = np.convolve(np.abs(voice), np.ones(2400) / 2400, "same"); duck = 1 - 0.55 * np.clip(env / 0.03, 0, 1)
mix = voice * 1.0 + music * 0.16 * duck + sfx * 0.32
mix = mix[:int(TOTAL * SR)]
mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
sf.write(f"mix_e{ep}.wav", mix, SR)
sw = [b for b in tl if b["shot"] == swap_shot][0]
cfg = {"tl": tl, "ep": ep, "season": SEASON, "dia": DIA, "word": word, "next": nxt, "num": num, "total": round(TOTAL, 3),
       "counter": [[0, start_num], [round(sw["s"] + (sw["e"] - sw["s"]) * swap_k, 3), num]]}
json.dump(cfg, open(f"cfg_e{ep}.json", "w"), ensure_ascii=False)
print(f"ep{ep} total={TOTAL:.1f}s beats={len(tl)}")
