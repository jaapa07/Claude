# Lojinhas da Vila — a 3D episode engine

An original series about little animals who run small shops on a market street. The shots are vertical 9:16 at
2160×3840 and 30 fps. A deterministic Three.js engine renders every frame offline, so the same episode
always gives the same video, frame for frame.

**Episode 01 — "O cliente que não queria pagar"** (60 s). Bao the kitten sells squishy toys from his cart. Kiko the
red panda tries to walk off with the biggest one. There is a chase through the village, a fall in slow motion and a
pouch full of coins, and it ends happily. Tami the bunny runs the bun stall next door.

Season 1, all 60 s:

| ep | title | story |
|---|---|---|
| 01 | O cliente que não queria pagar | Kiko tries to take the biggest toy; the chase ends with Bao giving back his dropped coins. |
| 02 | O brinquedo que fugiu | A peach mochi rolls away down the street; Bao chases it to little Pipo, who is crying, and gives it to him. |
| 03 | Dia de chuva | A storm hits; Bao shares his umbrella with Kiko and they help Tami cover her buns, then have tea together. |
| 04 | A troca de barracas | Bao and Tami swap stalls: burnt buns and a mochi that flies onto Bao's head, then they teach each other. |
| 05 | O Kiko quer trabalhar | Kiko helps at the stall and knocks the toys over; Bao is patient, and Kiko's honesty wins over Vovó Lin. |
| 06 | Festival das lanternas | Bao saves Mimi's lantern from the wind and loses his own; the village lights the sky for him. |
| 07 | A moeda falsa | Mimi pays with a chocolate coin; Bao accepts it, she tells the truth, and they share it. |

Episodes 02–07 are built on `engine/kit.js` (`episodeKit`), which sets up the street, the cast, lines and footsteps.

## Run it

```bash
python3 render/fetch_assets.py            # once: three.js, GSAP, fonts (npm) + CC0 textures/HDRI (Poly Haven)
pip install kokoro-onnx soundfile numpy   # character voices (Kokoro-82M default voices)
pip install torch torchaudio "transformers>=5.10" accelerate pydub audioop-lts   # narration: VoiceStudio / OmniVoice
git clone --depth 1 https://github.com/debpalash/VoiceStudio ~/debpalash/voicestudio   # or set VOICESTUDIO=/path
npm i -g playwright                       # headless Chromium drives the renderer

# look at it interactively (scrub bar + play)
node -e "import('./render/serve.mjs').then(m=>m.serve(8080))"   # then open http://127.0.0.1:8080/player.html?ep=ep01

# stills for checking shots (fast preview quality)
node render/render.mjs ep01 --stills 3,7.5,20.8,39.3 --w 360 --h 640 --out out/stills

# narration with VoiceStudio (child voice; ~1 min per line on CPU, the model downloads once from Hugging Face, ~3 GB)
python3 render/voicestudio_tts.py out/ep01
#   your own voice: minha_voz/referencia.wav (5-15 s, clean) + minha_voz/referencia.txt (what you say in it), then
#   VS_MINHA_VOZ=Narrador python3 render/voicestudio_tts.py out/ep01

# the whole thing: 4K frames in parallel (resumable), SFX+music, voices, mix to -14 LUFS, H.264/AAC mp4
render/render_all.sh ep01 4 final         # -> out/ep01/ep01.mp4 (4K)
W=1080 H=1920 render/render_all.sh ep02 3 final   # 1080p, about 4x faster
```

`--q` sets the quality: `preview` uses 6 fur shells, no MSAA and no motion blur. `final` uses 16 shells, 4× MSAA, 32-tap DOF
and 3 motion-blur sub-frames. `uhd` is a slightly lighter final. On a CPU-only machine (SwiftShader) a final 4K frame takes about
13 s. Each browser uses about one core, so `render_all.sh` starts one worker per core.

## How it is built

| layer | file | what it gives you |
|---|---|---|
| engine | `engine/core.js` | renderer, sun + sky + HDRI light, soft shadows that follow the action, post (depth of field, bloom, grade, grain), motion blur by sub-frame accumulation, `seek(t)` |
| fur | `engine/fur.js` | shell fur shader: strands, clumping, per-species colour patterns in GLSL, inertia (fur trails behind motion), rim light |
| characters | `engine/character.js` | rigged body: hips, spine, 2-bone IK arms, legs, a tail chain, a head with eyes (highlights, wet layer, star/happy/closed), lids, brows, nose, mouth with smile, frown and open, blush, sweat and whiskers. Ears and tail move with velocity. |
| species & wardrobe | `engine/species.js` | `SPECIES` (cat, red panda, bunny), `OUTFITS` (apron, vest, wrap top, flower, neckerchief), `CAST` |
| acting | `engine/clips.js` | `Performance`: keyframed pose tracks with GSAP eases, walk/run/tiptoe/strut paths with gait from distance (no foot sliding), breathing, blinks; clips `reach`, `hop`, `celebrate`, `talk`, `lookAt`, `express`, `nod`, `headShake`, `shiver`, `whistle` |
| props | `engine/props.js` | squishy plush toys (squeeze deformation with paw dents and jiggle), coins with deterministic physics, pouch, buns, steamers, lanterns, signs, crates; `schedule()` moves props between hands and places |
| sets | `engine/sets.js` | shop fronts (8 kinds of shop, two storeys, noren curtains that sway, lanterns), the toy stall, the bun stall, `buildStreet()` |
| effects | `engine/fx.js` | light shafts, dust, steam, emote bubbles (💢 ❗ ♪ 💗 💫), sparkles, confetti, puffs, speed lines, title cards |
| camera | `engine/camera.js` | a shot list; each shot is framed by target / azimuth / elevation / width, so it never clips into characters in the narrow 9:16 frame. Also focus pull, shake, roll and exposure per shot. |
| sound | `engine/audio.js` | ~40 procedural foley sounds (squish, squeak, coins, steps, whoosh, boing…), placed in stereo from the camera; music moods `market curious sneak chase slowmo hush tender party`, ducked under the dialogue |
| narration | `render/voicestudio_tts.py` | [VoiceStudio](https://github.com/debpalash/VoiceStudio)'s OmniVoice engine: the child narrator is a *designed* voice ("female, child, high pitch"). With a recording in `minha_voz/` it can also clone your own voice (`VS_MINHA_VOZ=Narrador`). |
| voices | `render/voices.py` | Kokoro-82M pt-BR default voices: Bao = `pm_alex`, Kiko = `pm_santa`, Tami = `pf_dora`, pitched up to sound cartoony. It uses VoiceStudio's take or your own recording when one exists. |
| mix/encode | `render/mix.py` | voices + SFX/music → loudness-normalised (-14 LUFS) → mp4 |

## The series: who is who

**Bao is the main character and appears in every episode.** He is an orange tabby kitten in a green apron with a paw-print pocket, and he runs the toy cart on Rua da Felicidade. He works hard and is kind and honest. His stories end with kindness winning out: in episode 01 he gives back the coins Kiko dropped, and Kiko ends up buying every toy. His voice is Kokoro `pm_alex`, pitched up (`render/voices.py`).

Recurring cast:
* **Kiko**: a sly red panda in a yellow vest. He tries to get away with things and learns a lesson.
* **Tami**: a bunny in a red wrap top with a flower. She runs the bun stall next door and reacts to everything.
* **Pipo** (puppy kid) and his mum **Bela**, **Vovó Lin** (a strict grandma panda with a cane) and little **Mimi** (a hamster in a beanie).

The narrator is the child voice from VoiceStudio.

## Making episode 02

Copy `episodes/ep01.js` to `episodes/ep02.js`. An episode is one function, `async (engine, quality) => ({ duration, cues, voices, music })`:

1. `buildStreet(engine)` or your own set made from `shopFront`, `toyStall`, `bunStall`, `lantern`…
2. `CAST.Bao()` always (he is the main character), plus `CAST.Kiko()`, `CAST.Tami()` or a new species/outfit, and a `new Performance(...)` for each actor.
3. Act it out with `path`, `keys` and the clips. Move props with `schedule`. Add effects.
4. `cue(t, 'squish', {pos})` for sounds, `say(t, 'Tami', 'Olá!')` for lines, `music = [{t, mood}]`.
5. `shots(engine, [...])` for the camera.

Then run `render/render_all.sh ep02`. `episodes/lab_cast.js` is a turntable and expression lab for designing new
characters (`player.html?ep=lab_cast&who=Tami&cam=close`).

## Credits & licences

* Code: original to this project. three.js (MIT); GSAP 3.12.5 (standard "no charge" GSAP license), used only for easing curves.
* Textures and HDRI: [Poly Haven](https://polyhaven.com), CC0.
* Fonts: ZCOOL KuaiLe, Ma Shan Zheng, Fredoka (SIL Open Font License) via @fontsource.
* Voices: Kokoro-82M (Apache-2.0) with its built-in voices; the narrator comes from VoiceStudio (AGPL-3.0, used as an external tool, not bundled) running the OmniVoice model (Apache-2.0) in voice-design mode. No real person's voice is cloned unless you supply your own recording.
* Characters, story, music and sound effects: original and generated procedurally.
