extends SceneTree
## godot --headless --path . -s tools/arte/mar_leve.gd : grava em assets/environments/mar/pecas as peças do deserto com menos triângulos, para o mar de baixo (scripts/world/sea_place.gd).
## Número: triângulos no máximo. Negativo: a peça não se deixa reduzir pelo motor, e os pontos são juntados numa grade deste tamanho, em centímetros.
const PECAS := {"ds_nau_castelo": -24, "ds_nau_de_pe": 3900, "ds_proa": 5100, "ds_torii_areia": 2200, "ds_coral": 1200, "ds_coral_b": 1200, "ds_coral_c": 680, "ds_mastro_vela": 1100, "ds_ossada": 2000, "ds_sino": 690, "rocha_a": 580, "rocha_b": 680, "ds_barco": 930, "ds_concha": 700, "lanterna_pedra": 510, "bau": 880, "bau_tampa": 680, "ds_ancora": 320}

func _init() -> void:
	DirAccess.make_dir_recursive_absolute("res://assets/environments/mar/pecas")
	for n: String in PECAS:
		var m: Mesh = (load("res://assets/environments/pecas/%s.glb" % n).instantiate().find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh; var a := m.surface_get_arrays(0); var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]; var quer: int = PECAS[n]
		if quer < 0: ix = _grade(a, -quer * 0.01)
		else:
			var im := ImporterMesh.new(); im.add_surface(Mesh.PRIMITIVE_TRIANGLES, a); im.generate_lods(60.0, 25.0, [])
			for k in im.get_surface_lod_count(0): if ix.size() / 3 > quer: ix = im.get_surface_lod_indices(0, k)
		var novo := {}; var ordem := PackedInt32Array(); var jx := PackedInt32Array()
		for i in ix: if not novo.has(i): novo[i] = ordem.size(); ordem.append(i)
		for i in ix: jx.append(novo[i])
		var b: Array = []; b.resize(Mesh.ARRAY_MAX); var v := PackedVector3Array(); var nn := PackedVector3Array(); var uv := PackedVector2Array(); var c := PackedColorArray()
		for i in ordem: v.append(a[Mesh.ARRAY_VERTEX][i]); nn.append(a[Mesh.ARRAY_NORMAL][i]); uv.append(a[Mesh.ARRAY_TEX_UV][i]); c.append(a[Mesh.ARRAY_COLOR][i])
		b[Mesh.ARRAY_VERTEX] = v; b[Mesh.ARRAY_NORMAL] = nn; b[Mesh.ARRAY_TEX_UV] = uv; b[Mesh.ARRAY_COLOR] = c; b[Mesh.ARRAY_INDEX] = jx
		var r := ArrayMesh.new(); r.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, b); ResourceSaver.save(r, "res://assets/environments/mar/pecas/%s.res" % n, ResourceSaver.FLAG_COMPRESS); print("LEVE %s %d -> %d" % [n, a[Mesh.ARRAY_INDEX].size() / 3, jx.size() / 3])
	quit()

## Junta os pontos que caem na mesma casa (e olham para o mesmo lado) e joga fora os triângulos que fecharam.
func _grade(a: Array, lado: float) -> PackedInt32Array:
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]; var c: PackedColorArray = a[Mesh.ARRAY_COLOR]; var casa := {}; var vai := PackedInt32Array(); var pos := {}
	for i in v.size():
		var g := Vector3i((v[i] / lado).round()); var k := [g, Vector3i((n[i] * 1.2).round()), int(c[i].a * 21.0)]; if not pos.has(g): pos[g] = v[i]
		if not casa.has(k): casa[k] = i
		vai.append(casa[k]); 
	for i in v.size(): v[i] = pos[Vector3i((v[i] / lado).round())]
	a[Mesh.ARRAY_VERTEX] = v; var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]; var r := PackedInt32Array(); var ja := {}
	for t in range(0, ix.size(), 3):
		var p := v[ix[t]]; var q := v[ix[t + 1]]; var s := v[ix[t + 2]]; if p == q or q == s or p == s: continue
		var k := [p, q, s]; k.sort(); if ja.has(k): continue
		ja[k] = true; for j in 3: r.append(vai[ix[t + j]])
	return r
