class_name ShadowKit
## Quem faz a sombra não é a peça que se vê. O contorno entrava na sombra junto com a peça e cada pedra era uma chamada:
## aqui as peças paradas viram um grupo por trecho e os personagens ganham um corpo simples, no mesmo esqueleto (tools/arte/leve.py --sombra).

const TRECHO := 18.0
static var _mat: StandardMaterial3D
static var _corpos := {}

static func material() -> StandardMaterial3D:
	if _mat == null: _mat = StandardMaterial3D.new(); _mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return _mat

static func _so_sombra(no: GeometryInstance3D) -> void: no.name = "SombraLeve"; no.material_override = material(); no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY

## As peças paradas da fase. Quem quebra ou some com o portão fica com a sua sombra só para si.
static func cenario(w: WorldLevel) -> void:
	var soltas := {}; for g: Node in w.portoes.values(): if g is WallGate: for q: Node in g.atras: soltas[q] = true
	var grupos := {}
	for nome: String in w.pecas:
		for mi: Node in w.pecas[nome]:
			if not mi is MeshInstance3D or mi.mesh == null or mi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_ON: continue
			if soltas.has(mi) or nome in Breakables.TIPOS or not mi.visible: peca(mi); continue
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var k := "%s|%d" % [nome, floori(mi.position.x / TRECHO)]
			if not grupos.has(k): grupos[k] = []
			grupos[k].append(mi)
	if PostFx.celular(): _funde(w, grupos); return
	for k: String in grupos:
		var l: Array = grupos[k]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = l[0].mesh; mm.instance_count = l.size()
		for i in l.size(): mm.set_instance_transform(i, l[i].transform)
		var no := MultiMeshInstance3D.new(); no.multimesh = mm; _so_sombra(no); no.lod_bias = _simples(mm.mesh); w.add_child(no)

## No celular as peças paradas de um trecho viram uma malha só, com uma chamada por trecho.
static func _funde(w: WorldLevel, grupos: Dictionary) -> void:
	var trechos := {}; var moldes := {}
	for k: String in grupos:
		var t := int(k.get_slice("|", 1)); if not trechos.has(t): trechos[t] = SurfaceTool.new(); trechos[t].begin(Mesh.PRIMITIVE_TRIANGLES)
		for mi: MeshInstance3D in grupos[k]:
			if not moldes.has(mi.mesh): moldes[mi.mesh] = _molde(mi.mesh)
			for s in moldes[mi.mesh].get_surface_count(): (trechos[t] as SurfaceTool).append_from(moldes[mi.mesh], s, mi.transform)
	for t: int in trechos: var no := MeshInstance3D.new(); no.mesh = (trechos[t] as SurfaceTool).commit(); _so_sombra(no); w.add_child(no)

## Na sombra só a posição conta: sem normais e pintura, os pontos repetidos se juntam e sobra menos da metade.
static func _molde(de: Mesh) -> ArrayMesh:
	var m := ArrayMesh.new()
	for s in de.get_surface_count():
		var a := de.surface_get_arrays(s); var r := []; r.resize(Mesh.ARRAY_MAX); r[Mesh.ARRAY_VERTEX] = a[Mesh.ARRAY_VERTEX]; r[Mesh.ARRAY_INDEX] = a[Mesh.ARRAY_INDEX]
		var t := SurfaceTool.new(); t.create_from_arrays(r); t.deindex(); t.index(); t.commit(m)
	return m

## As árvores e moitas pintadas da fase (_recortes): todas numa folha só, uma chamada por trecho.
static func arvores(w: WorldLevel, lista: Array, info: Dictionary, q: Mesh) -> void:
	var nomes := info.keys(); nomes.sort(); var g := {}
	for c: Array in lista:
		if not info.has(c[0]) or c[8] != 2 and c[3] < -15.0: continue
		var k := floori(c[1] / TRECHO); if not g.has(k): g[k] = []
		g[k].append(c)
	if g.is_empty(): return
	var m := WorldLevel.shader("recorte_sombra"); m.set_shader_parameter("folha", load("res://assets/environments/recortes_sombra.png"))
	for k: int in g:
		var l: Array = g[k]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = q; mm.instance_count = l.size()
		for i in l.size():
			var c: Array = l[i]; var d: Dictionary = info[c[0]]
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(c[4] * d.prop * c[5], c[4], 1.0)), Vector3(c[1], c[2], c[3]))); mm.set_instance_custom_data(i, Color(fposmod(c[1] * 0.37 + c[3] * 0.73, 1.0), nomes.find(c[0]) / 16.0, c[7], d.pe))
		var no := MultiMeshInstance3D.new(); no.multimesh = mm; no.extra_cull_margin = 9.0; _so_sombra(no); no.material_override = m; w.add_child(no)

## Uma peça que se mexe, quebra ou some: a sombra vai junto, como filha.
static func peca(mi: MeshInstance3D) -> void:
	if mi.has_node("SombraLeve"): return
	var s := MeshInstance3D.new(); s.mesh = mi.mesh; _so_sombra(s); s.lod_bias = _simples(mi.mesh); s.visibility_range_end = mi.visibility_range_end; mi.add_child(s); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

static func _simples(m: Mesh) -> float: return 0.04 if PostFx.celular() and m is ArrayMesh and (m as ArrayMesh).surface_get_array_index_len(0) > 4500 else 1.0

## Personagem: troca a sombra do modelo pela do corpo simples. Devolve o corpo, ou null se o modelo não tem um.
static func corpo(modelo: Node3D, arq: String) -> MeshInstance3D:
	if not _corpos.has(arq):
		var f := arq + "_sombra.glb"; _corpos[arq] = null
		if ResourceLoader.exists(f): var o: Node = (load(f) as PackedScene).instantiate(); var q: MeshInstance3D = InkMaterials.malhas(o)[0]; _corpos[arq] = [q.mesh, q.skin]; o.free()
	var sk := modelo.find_children("*", "Skeleton3D", true, false)
	if _corpos[arq] == null: return null
	for m in InkMaterials.malhas(modelo): m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var s := MeshInstance3D.new(); s.mesh = _corpos[arq][0]; _so_sombra(s); s.extra_cull_margin = 2.0
	if sk.is_empty(): InkMaterials.malhas(modelo)[0].add_child(s)                                 # sem ossos: vai presa na própria malha
	else: s.skin = _corpos[arq][1]; sk[0].add_child(s); s.skeleton = NodePath("..")
	return s

## A mesma coisa para quem nasce e se desfaz em tinta: a sombra acompanha o "some" de `mt` (InkMaterials.ajusta).
static func bicho(modelo: Node3D, arq: String, mt: Material) -> void:
	var s := corpo(modelo, arq); if s and mt: mt.set_meta(&"sombra", s)
