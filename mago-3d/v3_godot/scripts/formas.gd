class_name Formas
## Malhas feitas em código para as criaturas: sólidos de revolução, pedras irregulares e folhas/asas.

static var _cache := {}


static func _malha(tris: PackedVector3Array, facetado: bool) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_smooth_group(-1 if facetado else 0)
	for v in tris:
		st.add_vertex(v)
	st.generate_normals()
	st.index()
	return st.commit()


## Gira o perfil (x = raio, y = altura, de baixo para cima) em volta do eixo Y.
## `curva`: Callable(ponto) -> ponto, para entortar o sólido.
static func torno(perfil: Array, seg := 14, curva := Callable(), facetado := false) -> ArrayMesh:
	var linhas: Array = []
	for q in perfil:
		var l := PackedVector3Array()
		for j in seg + 1:
			var a := TAU * (j % seg) / seg
			var p := Vector3(cos(a) * q.x, q.y, sin(a) * q.x)
			l.append(curva.call(p) if curva.is_valid() else p)
		linhas.append(l)
	var t := PackedVector3Array()
	for i in linhas.size() - 1:
		for j in seg:
			var a: Vector3 = linhas[i][j]
			var b: Vector3 = linhas[i][j + 1]
			var c: Vector3 = linhas[i + 1][j]
			var d: Vector3 = linhas[i + 1][j + 1]
			if perfil[i].x > 0.0:
				t.append_array([a, b, c])
			if perfil[i + 1].x > 0.0:
				t.append_array([b, d, c])
	return _malha(t, facetado)


## Pedra irregular com os três raios dados. `facetado`: faces planas (o contorno usa a versão lisa).
static func pedra(raios: Vector3, semente: int, facetado := true, rugosidade := 0.16) -> ArrayMesh:
	var chave := "%s_%d_%s" % [raios, semente, facetado]
	if _cache.has(chave):
		return _cache[chave]
	var perfil: Array = []
	for i in 7:
		var a := -PI / 2 + PI * i / 6.0
		perfil.append(Vector2(0.0 if i in [0, 6] else cos(a), sin(a)))
	var s := float(semente) * 7.31
	var curva := func(p: Vector3) -> Vector3:
		var n := sin(p.x * 4.1 + s) * cos(p.y * 3.7 + s * 1.3) + sin(p.z * 4.6 + s * 0.7) * 0.8
		# puxa para um bloco: lados mais planos do que uma esfera
		var m := maxf(absf(p.x), maxf(absf(p.y), absf(p.z)))
		return p * lerpf(1.0, 0.82 / maxf(m, 0.3), 0.55) * (1.0 + n * rugosidade) * raios
	var malha := torno(perfil, 9, curva, facetado)
	_cache[chave] = malha
	return malha


## Folha / pena / nadadeira: plano pontudo e levemente curvo que nasce na origem e cresce em +Y.
static func folha(larg: float, comp: float, dobra := 0.25) -> ArrayMesh:
	var t := PackedVector3Array()
	var n := 6
	var ant := [Vector3.ZERO, Vector3.ZERO, Vector3.ZERO]
	for i in range(1, n + 1):
		var k := float(i) / n
		var l := larg * sin(PI * pow(k, 0.7)) * 0.5
		var z := dobra * k * k * comp
		var at := [Vector3(-l, comp * k, z + l * 0.3), Vector3(0, comp * k, z), Vector3(l, comp * k, z + l * 0.3)]
		for q in 2:
			t.append_array([ant[q], at[q], ant[q + 1], ant[q + 1], at[q], at[q + 1]])
		ant = at
	return _malha(t, false)


## Separa uma malha importada nas peças soltas que a formam (pernas, asas…), para poder animá-las.
## Devolve [{"malha", "centro", "min", "max", "sup"}], com os vértices de cada peça relativos ao centro dela.
static func ilhas(malha: Mesh) -> Array:
	var chave := "ilhas_" + malha.resource_path
	if _cache.has(chave):
		return _cache[chave]
	var saida: Array = []
	for sup in malha.get_surface_count():
		var arr := malha.surface_get_arrays(sup)
		var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
		var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX] if arr[Mesh.ARRAY_INDEX] != null else PackedInt32Array(range(vs.size()))
		var id := {}
		var pai: Array = []
		var no := PackedInt32Array()
		for v in vs:
			var k := v.snapped(Vector3.ONE * 0.001)
			if not id.has(k):
				id[k] = pai.size()
				pai.append(pai.size())
			no.append(id[k])
		var raiz := func(a: int) -> int:
			while pai[a] != a:
				a = pai[a]
			return a
		for t in range(0, ix.size(), 3):
			var a: int = raiz.call(no[ix[t]])
			for q in [1, 2]:
				pai[raiz.call(no[ix[t + q]])] = a
		var grupos := {}
		for t in range(0, ix.size(), 3):
			var g: int = raiz.call(no[ix[t]])
			if not grupos.has(g):
				grupos[g] = PackedVector3Array()
			for q in 3:
				grupos[g].append(vs[ix[t + q]])
		for g in grupos:
			var ps: PackedVector3Array = grupos[g]
			var mn := ps[0]
			var mx := ps[0]
			for p in ps:
				mn = mn.min(p)
				mx = mx.max(p)
			var c := (mn + mx) * 0.5
			var rel := PackedVector3Array()
			for p in ps:
				rel.append(p - c)
			saida.append({"malha": _malha(rel, true), "centro": c, "min": mn, "max": mx, "sup": sup})
	_cache[chave] = saida
	return saida
