"""Transforma a exportação web do Godot na página do jogo.
uso: python3 monta.py <pasta exportada (index.*)> <pasta de saída> <pasta com capa.jpg, capa-alta.jpg e titulo.webp>
O motor vai comprimido (35 MB viram 8) e os dados em pedaços de até 28 MB; os dois ficam em seções próprias de arquivos .wasm."""
import json, os, shutil, sys, zlib
E, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True); AQUI = os.path.dirname(os.path.abspath(__file__)); LIM = 28 * 2**20
le = lambda n: open(os.path.join(E, n), 'rb').read()

def leb(n):
    o = b''
    while True:
        b = n & 127; n >>= 7; o += bytes([b | (128 if n else 0)])
        if not n: return o

def guarda(nome, de, corpo):
    cab = b'\0asm\1\0\0\0\0' + leb(len(corpo) + 6) + leb(5) + de.encode(); open(os.path.join(S, nome), 'wb').write(cab + corpo); lista.append(dict(nome=nome, de=de, bytes=len(cab) + len(corpo), corta=len(cab)))

for f in os.listdir(S):
    if f.startswith(('motor', 'dados')): os.remove(os.path.join(S, f))
lista = []; m = le('index.wasm'); c = zlib.compressobj(9, zlib.DEFLATED, -15); guarda('motor.wasm', 'motor', c.compress(m) + c.flush()); d = le('index.pck')
for i in range(0, len(d), LIM): guarda(f'dados-{chr(97 + i // LIM)}.wasm', 'dados', d[i:i + LIM])
js = le('index.js').decode(); a = js.index('computePosition:function(evt,rect){'); b = js.index('}', a) + 1; open(os.path.join(S, 'index.js'), 'w').write(js[:a] + 'computePosition:function(evt,rect){return window.posicaoNaTela(evt,rect)}' + js[b:])
shutil.copy(os.path.join(E, 'index.audio.worklet.js'), S)
for n in ('capa.jpg', 'capa-alta.jpg', 'titulo.webp'): shutil.copy(os.path.join(sys.argv[3], n), S)
open(os.path.join(S, 'index.html'), 'w').write(open(os.path.join(AQUI, 'pagina.html')).read().replace('/*CFG*/{}', json.dumps(dict(arquivos=lista, motor=len(m), dados=len(d)))))
print([(x['nome'], round(x['bytes'] / 1e6, 1)) for x in lista], 'total', round(sum(x['bytes'] for x in lista) / 1e6, 1), 'MB')
