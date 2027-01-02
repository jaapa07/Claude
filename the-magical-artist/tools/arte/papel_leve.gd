extends SceneTree
## A folha recortada do Sakray que aparece nas lutas (scripts/npc/paper_sakray.gd, `leve`): a mesma pintura e os mesmos ossos, com 5 mil triângulos em vez de 41 mil.
## 1) godot --headless --path . -s tools/arte/lod_tira.gd -- PASTA characters/sakray/sakray
## 2) python tools/arte/papel_leve.py PASTA
## 3) godot --headless --path . -s tools/arte/papel_leve.gd -- PASTA   ->   assets/characters/sakray/papel_leve.res
func _initialize() -> void:
	var f := FileAccess.open(OS.get_cmdline_user_args()[0].path_join("papel.lod"), FileAccess.READ); var o: Node = load("res://assets/characters/sakray/sakray.glb").instantiate(); var mi: MeshInstance3D = o.find_children("*", "MeshInstance3D", true, false)[0]; var me: ArrayMesh = mi.mesh; var s := ArrayMesh.new()
	f.get_32()
	for k in me.get_surface_count():
		f.get_32(); var ix := PackedInt32Array()
		for i in f.get_32(): f.get_float(); ix = f.get_buffer(f.get_32() * 4).to_int32_array()
		s.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _so(me.surface_get_arrays(k), ix), [], {}, me.surface_get_format(k) & (Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES | Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS)); s.surface_set_name(k, me.surface_get_name(k))
		var m := StandardMaterial3D.new(); m.resource_name = me.surface_get_material(k).resource_name; s.surface_set_material(k, m); print(m.resource_name, " ", ix.size() / 3)
	s.custom_aabb = me.get_aabb().grow(0.1); print("erro ", ResourceSaver.save(s, "res://assets/characters/sakray/papel_leve.res", ResourceSaver.FLAG_COMPRESS)); o.free(); quit()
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
