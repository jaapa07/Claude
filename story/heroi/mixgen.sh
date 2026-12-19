# mixgen.sh PART : mixed voices for one episode (run from story/heroi)
#   lines whose voice is in "vs_voices" -> VoiceStudio's free engine (OmniVoice, designed voice from a text description)
#   every other line                    -> Chatterbox (cb_gen.py, "cb_voices")
# Designed VoiceStudio voices are kept in vsref/ so the narrator sounds the same in every episode.
set -e; P=$1; S=/tmp/claude-0/s/148882327810/scratchpad; T=$S/mix_$P
mkdir -p $P/vo vsref $T/vo
python3 - "$P" "$T" <<'EOF'
import json, sys, os, shutil
p, t = sys.argv[1], sys.argv[2]; spec = json.load(open(f"{p}/lines.json")); vs = spec.get("vs_voices", {})
idx = [i for i, l in enumerate(spec["lines"]) if l.get("voice") in vs and not os.path.exists(f"{p}/vo/line{i:02d}.wav")]
json.dump({"ov_lang": "pt", "ov_speed": spec.get("ov_speed", 1.0), "ov_seed": 7, "ov_voices": vs, "lines": [spec["lines"][i] for i in idx]}, open(f"{t}/lines.json", "w"), ensure_ascii=False)
json.dump(idx, open(f"{t}/map.json", "w"))
for n in vs:
    r = f"vsref/ref_{n}.wav"
    if os.path.exists(r): shutil.copy(r, f"{t}/vo/ref_{n}.wav")
print("VoiceStudio lines:", idx)
EOF
if [ "$(cat $T/map.json)" != "[]" ]; then
  $S/ov/bin/python ../engine/omnivoice_gen.py $T
  python3 - "$P" "$T" <<'EOF'
import json, sys, shutil, glob, os
p, t = sys.argv[1], sys.argv[2]
for k, i in enumerate(json.load(open(f"{t}/map.json"))): shutil.move(f"{t}/vo/line{k:02d}.wav", f"{p}/vo/line{i:02d}.wav")
for r in glob.glob(f"{t}/vo/ref_*.wav"): shutil.copy(r, "vsref/" + os.path.basename(r))
EOF
fi
rm -rf $T
$S/cb/bin/python cb_gen.py $P
