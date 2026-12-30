"""Transforma a exportação web do Godot na página do jogo.
uso: python3 monta.py <pasta exportada (index.*)> <pasta de saída> <pasta com capa.jpg, capa-alta.jpg e titulo.webp>
O motor vai comprimido (35 MB viram 8). Os dados se dividem por partes.json (feito por partes.py): o que todos os capítulos usam, o que só
alguns usam e as músicas. Cada pacote vai em pedaços pequenos, com a impressão digital no nome: o que não mudou não se baixa de novo."""
import hashlib, json, os, shutil, struct, sys, zlib
E, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True); AQUI = os.path.dirname(os.path.abspath(__file__)); LIM = 5 * 2**20
le = lambda n: open(os.path.join(E, n), 'rb').read()

def leb(n):
    o = b''
    while True:
        b = n & 127; n >>= 7; o += bytes([b | (128 if n else 0)])
        if not n: return o

lista = []
def guarda(de, corpo):
    for i in range(0, len(corpo), LIM):
        p = corpo[i:i + LIM]; cab = b'\0asm\1\0\0\0\0' + leb(len(p) + 6) + leb(5) + b'dados'; t = cab + p; nome = f'{de}-{i // LIM}-{hashlib.sha256(t).hexdigest()[:10]}.wasm'
        open(os.path.join(S, nome), 'wb').write(t); lista.append(dict(nome=nome, de=de, bytes=len(t), corta=len(cab)))

def abre(d):
    assert d[:4] == b'GDPC'; flags, base = struct.unpack('<IQ', d[20:32]); assert flags & 1 == 0; p = 96; n, = struct.unpack('<I', d[p:p + 4]); p += 4; r = []
    for _ in range(n):
        l, = struct.unpack('<I', d[p:p + 4]); p += 4; nome = d[p:p + l]; p += l; o, t = struct.unpack('<QQ', d[p:p + 16]); md = d[p + 16:p + 32]; f = d[p + 32:p + 36]; p += 36; r.append((nome, d[base + o:base + o + t], md, f))
    return r

def fecha(cab, l):
    fim = 100 + sum(4 + len(n) + 36 for n, *_ in l); base = (fim + 63) // 64 * 64; idx, corpo, o = b'', [], 0
    for n, t, md, f in l:
        idx += struct.pack('<I', len(n)) + n + struct.pack('<QQ', o, len(t)) + md + f; e = -len(t) % 16; corpo += [t, b'\0' * e]; o += len(t) + e
    return cab[:24] + struct.pack('<Q', base) + cab[32:96] + struct.pack('<I', len(l)) + idx + b'\0' * (base - fim) + b''.join(corpo)

for f in os.listdir(S):
    if f.endswith('.wasm'): os.remove(os.path.join(S, f))
partes = json.load(open(os.path.join(AQUI, 'partes.json'))); m = le('index.wasm'); c = zlib.compressobj(9, zlib.DEFLATED, -15); guarda('motor', c.compress(m) + c.flush()); d = le('index.pck'); grupos = {}
for a in abre(d): n = a[0].rstrip(b'\0').decode().replace('res://', '', 1); grupos.setdefault(partes.get(n, 'comum'), []).append(a)
tam = {}
for g in sorted(grupos): x = fecha(d[:96], grupos[g]); tam[g] = len(x); guarda(g, x)
js = le('index.js').decode(); a = js.index('computePosition:function(evt,rect){'); b = js.index('}', a) + 1; open(os.path.join(S, 'index.js'), 'w').write(js[:a] + 'computePosition:function(evt,rect){return window.posicaoNaTela(evt,rect)}' + js[b:])
shutil.copy(os.path.join(E, 'index.audio.worklet.js'), S)
for n in ('capa.jpg', 'capa-alta.jpg', 'titulo.webp'): shutil.copy(os.path.join(sys.argv[3], n), S)
if os.path.exists(os.path.join(AQUI, 'ritmo.js')): shutil.copy(os.path.join(AQUI, 'ritmo.js'), S)
open(os.path.join(S, 'index.html'), 'w').write(open(os.path.join(AQUI, 'pagina.html')).read().replace('/*CFG*/{}', json.dumps(dict(arquivos=lista, motor=len(m), dados=tam['comum']))))
mb = lambda gs: round(sum(x['bytes'] for x in lista if x['de'] in gs) / 1e6, 1); caps = sorted({c for g in tam if g.startswith('c') and g[1:].isdigit() for c in g[1:]})
print({g: round(t / 1e6, 1) for g, t in tam.items()}); print('para abrir:', {c: mb(['motor', 'comum'] + [g for g in tam if g[1:].isdigit() and c in g[1:]]) for c in caps}, 'total', mb(list(tam) + ['motor']), 'MB')
