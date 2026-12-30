extends StoryScene
## Quem está dentro de uma sala com ele. passo: {gente: [[quem, x, z, lado]], falas, cam: [[x, y, z], [x, y, z]], riscos (panos de parede), risca: [x, y]: o jogador põe o risco de hoje, e `depois` são as falas do fim}  (x e z contados do meio da sala)

## Sete anos riscados na parede, um por dia, de cinco em cinco. `areas`: [x1, x2, y1, y2] dos panos de parede livres, contados do meio da sala.
func _riscos(areas: Array) -> void:
	if m.sala.has_node("riscos"): return
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var r := RandomNumberGenerator.new(); r.seed = 7
	for a: Array in areas:
		var y: float = a[3]
		while y > a[2]:
			var x: float = a[0]
			while x < a[1]:
				for k in 5:
					var p := Vector2(x + 0.022 * k + r.randf_range(-0.004, 0.004), y + r.randf_range(-0.006, 0.006)); var q := p + Vector2(r.randf_range(-0.008, 0.008), -0.078)
					if k == 4: p = Vector2(x - 0.014, y - 0.062); q = Vector2(x + 0.082, y - 0.016)
					var n := (q - p).orthogonal().normalized() * 0.0052
					for v: Vector2 in [p - n, p + n, q + n, p - n, q + n, q - n]: st.add_vertex(Vector3(v.x, v.y, 0))
				x += 0.132
			y -= 0.112
	var mi := MeshInstance3D.new(); mi.name = "riscos"; mi.mesh = st.commit(); mi.position = Vector3(0, 0, -3.385); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color("3a2a3c"); mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.sala.add_child(mi); mi.global_position = m.sala.origem + mi.position

func _cena(p: Dictionary) -> void:
	var o := m.sala.origem; if p.has("riscos"): _riscos(p.riscos)
	for q: Array in p.get("gente", []): var v: Villager = m.gente[q[0]]; v.segue(0.0); v._olha = null; v.poe(o + Vector3(q[1], 0, q[2]), q[3]); v.visible = true
	if p.has("cam"): var c: Array = p.cam; cam.cena(o + Vector3(c[0][0], c[0][1], c[0][2]), o + Vector3(c[1][0], c[1][1], c[1][2]), 1.0, 38.0); await espera(0.8)
	await falas(p.get("falas", [])); hud.cala(); if not p.has("risca"): return
	var r: Array = p.risca; var onde := o + Vector3(r[0], r[1], -3.34); var plano := Node3D.new(); m.sala.add_child(plano); plano.global_position = onde; cam.cena(onde + Vector3(0.5, -0.05, 3.7), onde + Vector3(-0.05, -0.02, 0), 0.9, 34.0); await j.vai_para(Vector3(onde.x + 0.9, o.y, -0.9), 2.4); j.vira(onde)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [PackedVector2Array([Vector2(-0.01, 0.30), Vector2(0.01, 0.16), Vector2(-0.01, 0.0), Vector2(0.0, -0.15), Vector2(0.02, -0.30)])], func(_u: float) -> void: pass, 0.5, true); m.rito.larga_pincel(); m.rito.guarda(); Sound.toca("completo", -4.0); fx.clarao(onde + Vector3(0, 0, 0.2), 1.8, 0.5, 0.8, 1.0); await espera(0.4); await falas(p.get("depois", [])); hud.cala()
