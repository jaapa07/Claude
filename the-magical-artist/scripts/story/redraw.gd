extends StoryScene
## Um trecho que já chegou sem chão (capítulo 22, jogada). passo: {de, ate, monta: só apaga, e a história segue, riscos: x dos quatro riscos de garra na neve, voz: [quem, texto] na beira, depois: [quem, texto]}
func _cena(p: Dictionary) -> void:
	var f := Game.nivel.papel; var a: float = p.de; var b: float = p.ate
	if p.has("riscos"): _riscos(p.riscos)
	if p.get("monta", false): f.some_ja(a, b); return
	m.alvo_x = a - 0.9; var disse := false
	while f.sumidas(a, b) > 0:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if not disse and p.has("voz") and j.global_position.x > a - 3.0: disse = true; hud.voz.ja(p.voz[0], p.voz[1])
	m.alvo_x = INF; if p.has("depois"): hud.voz.ja(p.depois[0], p.depois[1])

## Quatro riscos fundos na neve, do tamanho de um braço cada um.
func _riscos(x: float) -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for c: Array in [[Color("c3d2f0"), 0.17, 0.0], [Color("33438c"), 0.10, 0.006]]:
		for k in 4:
			var ant: Array = []
			for i in 13:
				var u := i / 12.0; var o := Vector3(-1.15 + 2.3 * u + 0.16 * k, c[2], -0.95 + 0.42 * k + 0.30 * sin(u * 2.6) - 0.1 * (k % 2)); var l := Vector3(0.12, 0, 1.0).normalized() * float(c[1]) * pow(sin(PI * clampf(u * 0.96 + 0.02, 0.0, 1.0)), 0.6); var q := [o - l, o + l]; st.set_color(c[0])
				if i: for v: Vector3 in [ant[0], ant[1], q[1], ant[0], q[1], q[0]]: st.add_vertex(v)
				ant = q
	var mi := MeshInstance3D.new(); mi.mesh = st.commit(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.vertex_color_is_srgb = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(mi); mi.position = Vector3(x, chao(x) + 0.045, 0.2)
