@tool
extends EditorScenePostImport
## Roda só na importação dos personagens: põe em cada malha as versões mais leves de <modelo>.lod (tools/arte/leve.py --lod).
## Elas usam os mesmos pontos do modelo inteiro, então roupa, textura e ossos não mudam; o Godot troca sozinho quando a diferença fica menor que um ponto da tela.

func _post_import(cena: Node) -> Object:
	if "/moradores/" in get_source_file() or "/festa/" in get_source_file(): for ap: AnimationPlayer in cena.find_children("*", "AnimationPlayer", true, false): _enxuga(ap)
	var arq := get_source_file().get_basename() + ".lod"; if not FileAccess.file_exists(arq): push_error("sem " + arq); return cena
	var f := FileAccess.open(arq, FileAccess.READ)
	for mi: MeshInstance3D in cena.find_children("*", "MeshInstance3D", true, false):
		var de: ArrayMesh = mi.mesh; var m := ArrayMesh.new(); m.resource_name = de.resource_name; if f.get_32() != de.get_surface_count(): push_error("lod de outro modelo: " + arq); return cena
		var primeiras := {}
		for s in de.get_surface_count():
			var a := de.surface_get_arrays(s); if f.get_32() != a[Mesh.ARRAY_VERTEX].size(): push_error("lod velho, refaça: " + arq); return cena
			var lods := {}
			for k in f.get_32(): var e := f.get_float(); var n := f.get_32(); lods[e] = f.get_buffer(n * 4).to_int32_array()
			if s == 0: primeiras = lods
			m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], lods, de.surface_get_format(s) & (Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES | Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS)); m.surface_set_name(s, de.surface_get_name(s)); m.surface_set_material(s, de.surface_get_material(s))
		if "/festa/" in arq: m.set_meta(&"lods", primeiras)                                   # o povo da festa monta a própria malha (scripts/npc/festival_crowd.gd)
		m.custom_aabb = de.custom_aabb; mi.mesh = m
	return cena

## O Godot grava uma chave por quadro em cada osso. Aqui ficam só as que mudam o movimento: a reta entre duas chaves nunca se afasta mais que 0,35 grau (ou 0,8 mm) do original.
static func _enxuga(ap: AnimationPlayer) -> void:
	var antes := 0; var depois := 0
	for n in ap.get_animation_list():
		var a := ap.get_animation(n)
		for t in range(a.get_track_count() - 1, -1, -1):
			var tipo := a.track_get_type(t); if tipo == Animation.TYPE_SCALE_3D: a.remove_track(t); continue
			var gira := tipo == Animation.TYPE_ROTATION_3D; if not gira and tipo != Animation.TYPE_POSITION_3D: continue
			var k := a.track_get_key_count(t); var v := []; var h := PackedFloat64Array(); for i in k: v.append(a.track_get_key_value(t, i)); h.append(a.track_get_key_time(t, i))
			var fica := {0: true, k - 1: true}; var pilha := [[0, k - 1]]; antes += k
			while not pilha.is_empty():
				var p: Array = pilha.pop_back(); var pior := 0.0; var onde := -1
				for i in range(p[0] + 1, p[1]):
					var u := (h[i] - h[p[0]]) / (h[p[1]] - h[p[0]]); var e: float = rad_to_deg((v[p[0]] as Quaternion).slerp(v[p[1]], u).angle_to(v[i])) / 0.35 if gira else (v[p[0]] as Vector3).lerp(v[p[1]], u).distance_to(v[i]) / 0.0008
					if e > pior: pior = e; onde = i
				if pior > 1.0: fica[onde] = true; pilha.append([p[0], onde]); pilha.append([onde, p[1]])
			if fica.size() == 2 and (rad_to_deg((v[0] as Quaternion).angle_to(v[k - 1])) < 0.05 if gira else (v[0] as Vector3).distance_to(v[k - 1]) < 1e-4): fica.erase(k - 1)
			for i in range(k - 1, -1, -1): if not fica.has(i): a.track_remove_key(t, i)
			depois += a.track_get_key_count(t)
	print("chaves ", antes, " -> ", depois)
