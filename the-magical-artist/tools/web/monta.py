"""Transforma a exportação web do Godot na página do jogo.
uso: python3 monta.py <pasta exportada (index.*)> <pasta de saída> [capa.jpg] [titulo.webp]
O motor e os dados saem em pedaços menores que 30 MB; os dados vão dentro de um .wasm (seção própria), que é um tipo aceito pelo servidor."""
import json, os, shutil, sys
E, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True); AQUI = os.path.dirname(os.path.abspath(__file__)); LIM = 28 * 2**20

def leb(n):
    o = b''
    while True:
        b = n & 127; n >>= 7; o += bytes([b | (128 if n else 0)])
        if not n: return o

for f in os.listdir(S):
    if f.startswith(('motor-', 'dados-')): os.remove(os.path.join(S, f))
lista = []; m = open(os.path.join(E, 'index.wasm'), 'rb').read()
for i in range(0, len(m), LIM):
    n = f'motor-{chr(97 + i // LIM)}.wasm'; corpo = m[i:i + LIM]
    if i: c = leb(5) + b'motor' + corpo; cab = b'\0asm\1\0\0\0\0' + leb(len(c)) + leb(5) + b'motor'; open(os.path.join(S, n), 'wb').write(cab + corpo); lista.append(dict(nome=n, de='motor', bytes=len(cab) + len(corpo), corta=len(cab)))
    else: open(os.path.join(S, n), 'wb').write(corpo); lista.append(dict(nome=n, de='motor', bytes=len(corpo)))
d = open(os.path.join(E, 'index.pck'), 'rb').read()
for i in range(0, len(d), LIM):
    n = f'dados-{chr(97 + i // LIM)}.wasm'; corpo = d[i:i + LIM]; cab = b'\0asm\1\0\0\0\0' + leb(len(corpo) + 6) + leb(5) + b'dados'; open(os.path.join(S, n), 'wb').write(cab + corpo); lista.append(dict(nome=n, de='dados', bytes=len(cab) + len(corpo), corta=len(cab)))
js = open(os.path.join(E, 'index.js')).read(); a = js.index('computePosition:function(evt,rect){'); b = js.index('}', a) + 1; js = js[:a] + 'computePosition:function(evt,rect){return window.posicaoNaTela(evt,rect)}' + js[b:]; open(os.path.join(S, 'index.js'), 'w').write(js)
shutil.copy(os.path.join(E, 'index.audio.worklet.js'), S)
h = open(os.path.join(AQUI, 'pagina.html')).read().replace('/*CFG*/{}', json.dumps(dict(arquivos=lista))); open(os.path.join(S, 'index.html'), 'w').write(h)
for i, n in ((3, 'capa.jpg'), (4, 'titulo.webp')):
    if len(sys.argv) > i: shutil.copy(sys.argv[i], os.path.join(S, n))
print([(x['nome'], round(x['bytes'] / 1e6, 1)) for x in lista], 'total', round(sum(x['bytes'] for x in lista) / 1e6, 1), 'MB')
