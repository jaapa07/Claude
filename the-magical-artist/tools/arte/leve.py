"""Malhas mais leves das peças grandes do cenário (casas, torres, castelo, grutas).

python leve.py peca=triangulos [...]          (precisa do bpy: pip install bpy)

Lê assets/environments/pecas/<peca>.glb e grava <peca>.glb no lugar com perto do número de triângulos pedido.
Só a forma é simplificada, e as quinas arredondadas saem primeiro. Textura, camada, oclusão e vento de cada face nova
vêm da face antiga que estava naquele lugar, por isso a pintura projetada continua encaixando.

python leve.py --sombra characters/sakray/sakray=2600 [...]

Grava <modelo>_sombra.glb: um corpo simples no mesmo esqueleto, que só serve para fazer a sombra (scripts/world/shadow_kit.gd).
Quem refizer uma peça com cenario.py, mata.py, muralha.py ou castelo.py precisa passar de novo por aqui. Números usados:
casa_a=5500 casa_b=9000 casa_c=5500 casa_d=5000 castelo=9000 pagode=8000 torre_canto=5500 portal_cerco=5000 monumento=6000
cedro_a=5000 cedro_b=4000 toca=10000 cedro_oco=7000 onca_pedra=3500 poco=3500
--sombra characters/sakray/sakray=2600 characters/moradores/{menina,menino,guardiao,mapeiro}=1800 characters/festa/{festeira,festeiro}=1100
creatures/onca=1800 creatures/lobo=1600 creatures/golem=1400 creatures/caligrafo=1500 creatures/marionete=1000 creatures/contrarregra=1200 creatures/uivo=1400 creatures/mancha_viva=700 creatures/olho=800
--sombra --so=corpo,sombra,gente characters/mestre/mestre=1800      (--so: só estas superfícies; as que aparecem e somem ficam de fora)

python leve.py --lod --de=pasta_do_lod_tira characters/sakray/sakray [...]      (precisa de: pip install meshoptimizer)

Grava <modelo>.lod: listas menores de triângulos sobre os mesmos pontos, para quando o personagem está longe (scripts/core/lod_import.gd).
--de=pasta lê os originais de outro lugar.
"""
import json, struct, sys, os
import numpy as np
PASTA = os.path.join(os.path.dirname(__file__), '../../assets/environments/pecas/')
TIPO = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def le(f):
    b = open(f, 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l]); B = b[28 + l:]

    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = TIPO[a['componentType']]; n = N[a['type']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = np.dtype(t).itemsize * n; st = v.get('byteStride') or k
        return np.stack([np.frombuffer(B, t, n, o + st * q) for q in range(a['count'])]) if st != k else np.frombuffer(B, t, a['count'] * n, o).reshape(-1, n)
    return j, B, [({k: ac(v) for k, v in p['attributes'].items()}, ac(p['indices']).reshape(-1, 3).astype(int), p) for p in j['meshes'][0]['primitives']]


def simplifica(pos, tri, alvo):
    """Decimate do Blender com os vértices repetidos já soldados."""
    import bpy
    u, inv = np.unique(np.round(pos, 4), axis=0, return_inverse=True); t = inv.ravel()[tri]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata(u.tolist(), [], t.tolist()); me.update()
    o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1.0, alvo / len(t)); d.use_collapse_triangulate = True
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles()
    v = np.array([q.co[:] for q in m.vertices], np.float64); f = np.array([q.vertices[:] for q in m.loop_triangles], int); return v, f


def normais(v, f, corte=0.62):
    """Uma normal por canto: soma as faces vizinhas que dobram menos que o corte."""
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); a = np.linalg.norm(n, axis=1, keepdims=True); u = n / np.maximum(a, 1e-12)
    viz = [[] for _ in v]
    for i, t in enumerate(f):
        for k in t: viz[k].append(i)
    s = np.zeros((len(f), 3, 3))
    for i, t in enumerate(f):
        for k in range(3): l = np.array(viz[t[k]]); l = l[u[l] @ u[i] > corte]; s[i, k] = n[l].sum(0) if len(l) else u[i]
    return s / np.maximum(np.linalg.norm(s, axis=2, keepdims=True), 1e-12), u


def dono(cv, un, pos, tri):
    """Para cada face nova, a face antiga mais perto que olha para o mesmo lado."""
    from scipy.spatial import cKDTree
    a, b, c = pos[tri[:, 0]].astype(float), pos[tri[:, 1]].astype(float), pos[tri[:, 2]].astype(float); n = np.cross(b - a, c - a); ar = np.linalg.norm(n, axis=1); u = n / np.maximum(ar, 1e-12)[:, None]
    k = np.maximum(1, np.minimum(60, (ar / 0.004).astype(int))); quem = np.repeat(np.arange(len(tri)), k); rng = np.random.default_rng(3); r = np.sqrt(rng.random((len(quem), 1))); s = rng.random((len(quem), 1))      # pontos espalhados pelas faces antigas
    pts = a[quem] * (1 - r) + b[quem] * r * (1 - s) + c[quem] * r * s; pts[np.r_[True, np.diff(quem) > 0]] = ((a + b + c) / 3)
    d, i = cKDTree(pts).query(cv, k=min(48, len(pts))); q = quem[i]; pena = d + 0.35 * (1 - np.einsum('ijk,ik->ij', u[q], un)) + 0.02 * (ar[q] < 1e-6)
    return q[np.arange(len(cv)), pena.argmin(1)]


def leve(nome, alvo, de=PASTA):
    j, B, P = le(os.path.join(de, nome + '.glb')); A, tri, p = P[0]; pos = A['POSITION']; v, f = simplifica(pos, tri, alvo); no, un = normais(v, f)
    ok = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1) > 1e-7; f, no, un = f[ok], no[ok], un[ok]
    q = tri[dono(v[f].mean(1), un, pos, tri)]; a, b, c = (pos[q[:, k]].astype(float) for k in range(3)); e1, e2 = b - a, c - a; d11, d12, d22 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1); de_ = np.maximum(d11 * d22 - d12 * d12, 1e-14)
    from scipy.spatial import cKDTree
    novo = {k: [] for k in A}; perto = cKDTree(np.concatenate([pos, A['NORMAL'] * 0.12], 1))
    for k in range(3):
        r = v[f[:, k]] - a; x, y = (r * e1).sum(1), (r * e2).sum(1); s, t = (d22 * x - d12 * y) / de_, (d11 * y - d12 * x) / de_; w = np.stack([1 - s - t, s, t], 1)      # a textura continua no plano da face antiga
        for nm in A:
            if nm == 'POSITION': z = v[f[:, k]]
            elif nm == 'NORMAL': z = no[:, k]
            elif nm == 'TEXCOORD_0': z = np.einsum('ij,ijk->ik', w, A[nm][q].astype(float))
            else: z = A[nm][perto.query(np.concatenate([v[f[:, k]], no[:, k] * 0.12], 1))[1]].astype(float); z[:, 3] = A[nm][q[:, 0], 3]
            novo[nm].append(z)
    M = {k: np.stack(z, 1).reshape(-1, z[0].shape[1]) for k, z in novo.items()}
    ch = np.concatenate([np.round(M[k] * {'POSITION': 2000, 'NORMAL': 12, 'TEXCOORD_0': 60}.get(k, 0.5)) for k in M], 1); _, pri, inv = np.unique(ch, axis=0, return_index=True, return_inverse=True); I = inv.ravel().reshape(-1, 3); M = {k: z[pri] for k, z in M.items()}
    # grava no mesmo formato, com as outras superfícies intactas
    buf = bytearray(); views, accs = [], []

    def poe(z, tipo, alvo_, norm=False):
        while len(buf) % 4: buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': z.nbytes, 'target': alvo_}); buf.extend(z.tobytes()); ct = {np.dtype('u1'): 5121, np.dtype('u2'): 5123, np.dtype('u4'): 5125, np.dtype('f4'): 5126}[z.dtype]
        x = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(z), 'type': tipo}
        if norm: x['normalized'] = True
        if tipo == 'VEC3': x['min'] = z.min(0).tolist(); x['max'] = z.max(0).tolist()
        accs.append(x); return len(accs) - 1
    for n, (At, tr, pr) in enumerate(P):
        Q, T = (M, I) if n == 0 else (At, tr)
        for k in list(pr['attributes']):
            o = j['accessors'][pr['attributes'][k]]; z = Q[k]; z = z.astype(At[k].dtype) if At[k].dtype == np.float32 else np.clip(np.round(z), 0, np.iinfo(At[k].dtype).max).astype(At[k].dtype); pr['attributes'][k] = poe(np.ascontiguousarray(z), 'VEC%d' % z.shape[1], 34962, o.get('normalized', False))
        T = T.reshape(-1, 1); pr['indices'] = poe(T.astype(np.uint16 if T.max() < 65535 else np.uint32), 'SCALAR', 34963)
    j['bufferViews'], j['accessors'], j['buffers'] = views, accs, [{'byteLength': len(buf)}]
    while len(buf) % 4: buf.append(0)
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4)
    open(os.path.join(PASTA, nome + '.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(buf)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(buf), b'BIN\0') + buf); print(nome, len(tri), '->', len(I), 'pontos', len(pos), '->', len(M['POSITION']))


def sombra(arq, alvo, so=None):
    """Corpo só de sombra: posição, normal e os ossos do ponto antigo mais perto."""
    from scipy.spatial import cKDTree
    raiz = os.path.join(PASTA, '../../'); j, B, P = le(os.path.join(raiz, arq + '.glb')); b = 0; pos, tri, jo, pe = [], [], [], []
    if not j.get('skins'): cena([arq], alvo, os.path.join(raiz, arq + '_sombra.glb'), raiz); return
    if so: P = [q for q in P if j['materials'][q[2]['material']]['name'] in so]
    for A, t, _ in P: pos.append(A['POSITION']); tri.append(t + b); jo.append(A['JOINTS_0']); pe.append(A['WEIGHTS_0']); b += len(A['POSITION'])
    pos, tri, jo, pe = np.concatenate(pos), np.concatenate(tri), np.concatenate(jo), np.concatenate(pe); v, f = simplifica(pos, tri, alvo); g = (pos.max(0) - pos.min(0)).max() * .008
    while len(f) > alvo * 1.15 and g < 1:                      # corpo de muitos retalhos: cola o que está perto antes de enxugar
        _, a, i = np.unique(np.round(pos / g).astype(int), axis=0, return_index=True, return_inverse=True); t = i.ravel()[tri]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; t = t[np.unique(np.sort(t, 1), axis=0, return_index=True)[1]]; v, f = simplifica(pos[a], t, alvo); g *= 1.35
    n = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], fn)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); i = cKDTree(pos).query(v)[1]; buf = bytearray(); views, accs = [], []

    def poe(z, tipo, ct, extra=None, a=None):
        while len(buf) % 4: buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': z.nbytes, **({'target': a} if a else {})}); buf.extend(z.tobytes()); accs.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(z), 'type': tipo, **(extra or {})}); return len(accs) - 1
    v = v.astype(np.float32); CT = {np.dtype('u1'): 5121, np.dtype('u2'): 5123, np.dtype('f4'): 5126}; j2 = np.ascontiguousarray(jo[i]); p2 = np.ascontiguousarray(pe[i])
    at = {'POSITION': poe(v, 'VEC3', 5126, {'min': v.min(0).tolist(), 'max': v.max(0).tolist()}, 34962), 'NORMAL': poe(n.astype(np.float32), 'VEC3', 5126, None, 34962), 'JOINTS_0': poe(j2, 'VEC4', CT[j2.dtype], None, 34962), 'WEIGHTS_0': poe(p2, 'VEC4', CT[p2.dtype], {'normalized': True} if p2.dtype != np.float32 else None, 34962)}
    ix = poe(f.reshape(-1, 1).astype(np.uint16), 'SCALAR', 5123, None, 34963); sk = j['skins'][0]; a = j['accessors'][sk['inverseBindMatrices']]; o = j['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0)
    sk['inverseBindMatrices'] = poe(np.frombuffer(B, np.float32, a['count'] * 16, o).reshape(-1, 16), 'MAT4', 5126)
    for k in ('animations', 'textures', 'images', 'samplers', 'materials'): j.pop(k, None)
    j['meshes'] = [{'name': 'Sombra', 'primitives': [{'attributes': at, 'indices': ix}]}]; j['bufferViews'], j['accessors'] = views, accs
    while len(buf) % 4: buf.append(0)
    j['buffers'] = [{'byteLength': len(buf)}]; t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); t += b' ' * (-len(t) % 4)
    open(os.path.join(raiz, arq + '_sombra.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(buf)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(buf), b'BIN\0') + buf); print(arq, len(tri), '->', len(f), 'pontos', len(pos), '->', len(v), (28 + len(t) + len(buf)) // 1024, 'KB')


def cena(nomes, alvo, sai, de=PASTA):
    """Sombra de quem não tem ossos: só a posição dos pontos, uma malha por peça."""
    buf = bytearray(); views, accs, ms, tot = [], [], [], [0, 0]

    def poe(z, tipo, ct, a, extra):
        while len(buf) % 4: buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': z.nbytes, 'target': a}); buf.extend(z.tobytes()); accs.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(z), 'type': tipo, **extra}); return len(accs) - 1
    for nome in nomes:
        P = le(os.path.join(de, nome + '.glb'))[2]; b = 0; pos, tri = [], []
        for A, t, _ in P: pos.append(A['POSITION']); tri.append(t + b); b += len(A['POSITION'])
        pos, tri = np.concatenate(pos), np.concatenate(tri); v, f = simplifica(pos, tri, alvo); v = v.astype(np.float32); tot[0] += len(tri); tot[1] += len(f)
        ms.append({'name': os.path.basename(nome), 'primitives': [{'attributes': {'POSITION': poe(v, 'VEC3', 5126, 34962, {'min': v.min(0).tolist(), 'max': v.max(0).tolist()})}, 'indices': poe(f.reshape(-1, 1).astype(np.uint16), 'SCALAR', 5123, 34963, {})}]})
    while len(buf) % 4: buf.append(0)
    j = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(ms)))}], 'nodes': [{'name': m['name'], 'mesh': k} for k, m in enumerate(ms)], 'meshes': ms, 'bufferViews': views, 'accessors': accs, 'buffers': [{'byteLength': len(buf)}]}
    t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(sai, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(buf)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(buf), b'BIN\0') + buf); print(os.path.basename(sai), len(ms), 'peças', tot[0], '->', tot[1], (28 + len(t) + len(buf)) // 1024, 'KB')


def longe(p, ix, r, cola=2e-3):
    """Modelo em muitos retalhos não emagrece pelo caminho comum: aqui os pontos vizinhos se juntam, a forma emagrece inteira e cada triângulo volta para os pontos do retalho mais perto dele."""
    import ctypes as C, meshoptimizer as mo
    from meshoptimizer._loader import lib
    from scipy.spatial import cKDTree
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    P, z = C.c_void_p, C.c_size_t; lib.meshopt_simplify.argtypes = [P, P, z, P, z, z, z, C.c_float, C.c_uint, P]; lib.meshopt_simplify.restype = z
    F=ix.reshape(-1,3); nv=len(p); A=coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(nv,nv)); _,ch=connected_components(A,False)
    _,i=np.unique(np.round(p/cola).astype(np.int64),axis=0,return_inverse=True); i=i.ravel(); m=i.max()+1; W=np.stack([np.bincount(i,p[:,k])/np.bincount(i) for k in range(3)],1).astype(np.float32); W=np.ascontiguousarray(W); G=i[F]; G=G[(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2])]; g=np.ascontiguousarray(G.ravel().astype(np.uint32))
    x=np.zeros(len(g),np.uint32); e=np.zeros(1,np.float32); c=lib.meshopt_simplify(x.ctypes.data,g.ctypes.data,len(g),W.ctypes.data,m,12,int(len(ix)*r)//3*3,1.,0,e.ctypes.data); T=x[:c].reshape(-1,3); esc=mo.simplify_scale(W)
    N=lambda a:(lambda k:k/np.maximum(np.linalg.norm(k,axis=1,keepdims=True),1e-9))(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])); tp,fp=W[T],p[F]; q=np.concatenate([fp.mean(1),fp.reshape(-1,3)]); fi=np.r_[np.arange(len(F)),np.repeat(np.arange(len(F)),3)]; d,j=cKDTree(q).query(tp.mean(1),k=48); j=fi[j]; cu=d+.03*(1-np.einsum('ij,ikj->ik',N(tp),N(fp)[j])); ordem=np.argsort(cu,1); R=np.zeros((len(T),3),np.uint32); D=np.full(len(T),9.); arv={}
    for a in range(48):
        cc=ch[F[j[np.arange(len(T)),ordem[:,a]],0]]
        for h in np.unique(cc[D>.005]):
            if h not in arv: v=np.flatnonzero(ch==h); arv[h]=(v,cKDTree(p[v]))
            s=np.flatnonzero((cc==h)&(D>.005)); v,t=arv[h]; dd,k=t.query(tp[s]); dm=dd.max(1); ok=dm<D[s]; R[s[ok]]=v[k[ok]]; D[s[ok]]=dm[ok]
    b=(R[:,0]!=R[:,1])&(R[:,1]!=R[:,2])&(R[:,0]!=R[:,2]); R=R[b]; s=p[R]; k=cKDTree(np.concatenate([s.mean(1),s.reshape(-1,3),(s+s[:,[1,2,0]]).reshape(-1,3)/2])).query(fp.mean(1))[0]
    return R.ravel(), 1.1 * max(float(e[0]) * esc, np.percentile(k, 99.5) * .9, np.percentile(D, 90))


def lod(arq, de, partes=(0.55, 0.34, 0.2)):
    """O erro de cada versão (em metros) vai junto: o Godot só a usa quando ele é menor que um ponto da tela."""
    import ctypes as C, meshoptimizer as mo
    from meshoptimizer._loader import lib
    P, z = C.c_void_p, C.c_size_t; lib.meshopt_simplifyWithAttributes.argtypes = [P, P, z, P, z, z, P, z, P, z, P, z, C.c_float, C.c_uint, P]; lib.meshopt_simplifyWithAttributes.restype = z      # o pacote do pip declara estes tipos errado
    d = open(os.path.join(de, os.path.basename(arq) + '.malha'), 'rb').read(); o = 0

    def i32():
        nonlocal o; v = struct.unpack_from('<I', d, o)[0]; o += 4; return v

    def vet(t, n, k):
        nonlocal o; v = np.frombuffer(d, t, n * k, o).reshape(n, k).copy(); o += v.nbytes; return v
    out = bytearray(); tot = [0] * (len(partes) + 1)
    for _ in range(i32()):
        ns = i32(); out += struct.pack('<I', ns)
        for _ in range(ns):
            nv, ni = i32(), i32(); p, n, uv, ix = vet('<f4', nv, 3), vet('<f4', nv, 3), vet('<f4', nv, 2), vet('<u4', ni, 1).ravel(); at = np.ascontiguousarray(np.concatenate([n, uv * 8], 1).astype(np.float32)); esc = mo.simplify_scale(p); L = []; tot[0] += ni // 3
            for q, r in enumerate(partes):
                x = np.zeros(ni, np.uint32); e = np.zeros(1, np.float32); c = mo.simplify_with_attributes(x, ix, p, at, np.array([0.25, 0.25, 0.25, 0.25, 0.25], np.float32), target_index_count=int(ni * r) // 3 * 3, target_error=1.0, result_error=e); x = x[:c]
                e[0] *= esc
                if q == 1 and (e[0] > 0.06 or c > 1.2 * ni * r): x, e[0] = longe(p, ix, r); x = np.ascontiguousarray(x, np.uint32); c = len(x)
                if e[0] > 0.06: continue                                                 # nunca seria usada
                y = np.zeros(c, np.uint32); mo.optimize_vertex_cache(y, x, c, nv); e1 = np.zeros(1, np.float32); L.append((float(e[0]), y)); tot[q + 1] += c // 3
            L = [x for i, x in enumerate(L) if all(x[0] < y[0] for y in L[i + 1:])]            # versão mais pesada e mais errada que a seguinte: o Godot se confunde e a usa de perto
            out += struct.pack('<II', nv, len(L))
            for e, y in L: out += struct.pack('<fI', e, len(y)) + y.tobytes()
            print('  ', arq, ni // 3, [(len(y) // 3, round(e * 1000, 2)) for e, y in L], 'mm')
    open(os.path.join(PASTA, '../../', arq + '.lod'), 'wb').write(out); print(arq, tot)


if __name__ == '__main__':
    de = next((x[5:] for x in sys.argv if x.startswith('--de=')), PASTA); so = next((x[5:].split(',') for x in sys.argv if x.startswith('--so=')), None)
    for x in sys.argv[1:]:
        if x.startswith('--'): continue
        if '--lod' in sys.argv: lod(x, de)
        else: sombra(x.split('=')[0], int(x.split('=')[1]), so) if '--sombra' in sys.argv else leve(x.split('=')[0], int(x.split('=')[1]), de)
