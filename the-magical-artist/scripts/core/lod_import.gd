@tool
extends EditorScenePostImport
## Roda só na importação dos personagens: põe em cada malha as versões mais leves de <modelo>.lod (tools/arte/leve.py --lod).
## Elas usam os mesmos pontos do modelo inteiro, então roupa, textura e ossos não mudam; o Godot troca sozinho quando a diferença fica menor que um ponto da tela.

func _post_import(cena: Node) -> Object:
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
