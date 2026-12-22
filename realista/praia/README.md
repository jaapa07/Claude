# Praia (3D, 15 s, 1080p)

Blender Cycles (`pip install bpy`), ondas simuladas (equações de águas rasas), cor e som em Python. Sem modelos de vídeo por IA.

Planos, na ordem: `aerial` (96 quadros), `palm` (84), `low` (96), `sunset` (96), a 24 fps.

Ordem: `sim.py`, `scene.py -- <plano> "range(1,N+1)" 1280 16 out`, `bpost.py f out/*.exr`, `audio.py`, ffmpeg.
Os scripts esperam uma pasta `as/` com os céus e texturas do Poly Haven (CC0). Os céus `*_hy.exr` combinam o PNG 8K com o HDR 1K e o script dessa etapa não está aqui.
