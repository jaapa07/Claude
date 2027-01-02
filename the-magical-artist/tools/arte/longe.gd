extends SceneTree
## Estantes e torres da biblioteca vistas de longe: a mesma pintura, sem o que a câmera nunca vê (as costas, e dos rolos só a frente e o topo). O contorno de tinta fica só na madeira, e só do lado que desenha a beirada.
## godot --headless --path . -s tools/arte/longe.gd   ->   assets/environments/pecas/longe/<peça>.res   (superfície 0: a peça; 1: o contorno)
const ROLO := 1.2
var pai := {}
func _raiz(k: Vector3) -> Vector3:
	while pai[k] != k: pai[k] = pai[pai[k]]; k = pai[k]
	return k
func _init() -> void:
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://assets/environments/pecas/longe"))
	for nome: String in ["bb_torre", "bb_estante", "bb_estante_b"]:
		var o: Node = load("res://assets/environments/pecas/%s.glb" % nome).instantiate(); var me: Mesh = o.find_children("*", "MeshInstance3D", true, false)[0].mesh; var a := me.surface_get_arrays(0); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]; var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]
		pai = {}; var q: Array[Vector3] = []
		for p in v: var k := p.snapped(Vector3.ONE * 0.001); q.append(k); pai[k] = k
		for i in range(0, ix.size(), 3): for k in [1, 2]: pai[_raiz(q[ix[i + k]])] = _raiz(q[ix[i]])
		var caixa := {}
		for i in ix: var r := _raiz(q[i]); caixa[r] = (caixa[r] as AABB).expand(v[i]) if caixa.has(r) else AABB(v[i], Vector3.ZERO)
		var frente := PackedInt32Array(); var traco := PackedInt32Array()
		for i in range(0, ix.size(), 3):
			var t := [ix[i], ix[i + 1], ix[i + 2]]; var d := (n[t[0]] + n[t[1]] + n[t[2]]).normalized(); var tam: float = caixa[_raiz(q[t[0]])].size.length()
			if d.z > -0.3 if tam > ROLO else d.z > 0.4 or d.y > 0.75: frente.append_array(t)
			if tam > ROLO * 2.0 and d.z < 0.35: traco.append_array(t)
		var s := ArrayMesh.new()
		for l: PackedInt32Array in [frente, traco]: s.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _so(a, l), [], {}, me.surface_get_format(0) & Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES)
		print(nome, " ", ix.size() / 3, " -> ", frente.size() / 3, " + ", traco.size() / 3, " erro ", ResourceSaver.save(s, "res://assets/environments/pecas/longe/%s.res" % nome, ResourceSaver.FLAG_COMPRESS)); o.free()
	quit()
## Só os pontos que a lista usa.
func _so(a: Array, l: PackedInt32Array) -> Array:
	var de := {}; var ordem := PackedInt32Array(); var ix := PackedInt32Array()
	for i in l:
		if not de.has(i): de[i] = ordem.size(); ordem.append(i)
		ix.append(de[i])
	var r := []; r.resize(Mesh.ARRAY_MAX); var total: int = a[Mesh.ARRAY_VERTEX].size()
	for k in Mesh.ARRAY_MAX:
		if a[k] == null or k == Mesh.ARRAY_INDEX: continue
		var passo: int = a[k].size() / total; var b: Variant = a[k].duplicate(); b.resize(ordem.size() * passo)
		for i in ordem.size(): for j in passo: b[i * passo + j] = a[k][ordem[i] * passo + j]
		r[k] = b
	r[Mesh.ARRAY_INDEX] = ix; return r
