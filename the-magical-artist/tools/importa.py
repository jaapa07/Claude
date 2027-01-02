"""Ajusta os .import das imagens: mipmaps para o que aparece em 3D e compressão com perdas leves (arquivo web pequeno).
Rode depois da primeira importação e importe de novo.   uso: python3 tools/importa.py"""
import glob, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SEM_PERDA = ('letras.png', 'tinta.png', 'selo.png', 'rascunhos.png')
SO_2D = ('assets/ui/', 'assets/story/')
for a in glob.glob(R + '/assets/**/*.png.import', recursive=True) + glob.glob(R + '/assets/**/*.webp.import', recursive=True) + glob.glob(R + '/assets/**/*.jpg.import', recursive=True):
    s = o = open(a).read(); r = os.path.relpath(a, R)
    if 'importer="2d_array_texture"' in s: continue
    s = re.sub(r'compress/mode=\d', 'compress/mode=' + ('0' if os.path.basename(a)[:-7] in SEM_PERDA else '1'), s); s = re.sub(r'compress/lossy_quality=[\d.]+', 'compress/lossy_quality=0.86', s); s = re.sub(r'mipmaps/generate=\w+', 'mipmaps/generate=' + ('false' if r.startswith(SO_2D) else 'true'), s); s = re.sub(r'detect_3d/compress_to=\d', 'detect_3d/compress_to=0', s)
    if s != o: open(a, 'w').write(s); print(r)

# modelos: o chão guarda desenho nas cores dos vértices e os personagens ficam sempre perto; nada de simplificar esses
for a in glob.glob(R + '/assets/**/*.glb.import', recursive=True):
    r = os.path.relpath(a, R)
    if '/chao_' not in r and not r.startswith(('assets/characters', 'assets/creatures', 'assets/weapons')): continue
    s = o = open(a).read(); s = s.replace('meshes/generate_lods=true', 'meshes/generate_lods=false')
    if s != o: open(a, 'w').write(s); print(r)
