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
	for k: String in grupos:
		var l: Array = grupos[k]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = l[0].mesh; mm.instance_count = l.size()
		for i in l.size(): mm.set_instance_transform(i, l[i].transform)
		var no := MultiMeshInstance3D.new(); no.multimesh = mm; _so_sombra(no); no.lod_bias = _simples(mm.mesh); w.add_child(no)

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
	if _corpos[arq] == null or sk.is_empty(): return null
	for m in InkMaterials.malhas(modelo): m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var s := MeshInstance3D.new(); s.mesh = _corpos[arq][0]; s.skin = _corpos[arq][1]; _so_sombra(s); s.extra_cull_margin = 2.0; sk[0].add_child(s); s.skeleton = NodePath(".."); return s
