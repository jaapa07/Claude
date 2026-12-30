extends HandGame
## Pescar peixe pintado (jogada): ele nada em volta do tanque; quando passa embaixo do anel, mergulha o pincel.
## passo: {x, z, tanque: [x, y, z], n, falas: {"1": [quem, texto]}, erra: [[quem, texto]]}

const CORES := ["ff8a3c", "4fb8ff", "ffd23c", "e85a8a"]

func _cena(p: Dictionary) -> void:
	var t: Array = p.tanque; var c := m.bichos.ponto(t[0], t[2]) + Vector3(0, t[1], 0); await comeca(m.bichos.ponto(p.x, p.z), c); cam.cena(c + Vector3(0, 1.75, 1.7), c + Vector3(0, 0.0, 0.32), 1.0, 52.0); hud.dica("atacar", "Mergulhar o pincel")
	var anel := RingTime.new(0.26); Game.nivel.add_child(anel); anel.global_position = c + Vector3(0, 0.12, 0.28); anel.rotation.x = -PI / 2; anel.poe(-1.0); var erros := 0
	for i in int(p.n):
		var f := Peixe.new(Color(CORES[i % 4])); Game.nivel.add_child(f); var a := PI * 1.2; var vel := 1.35 + 0.35 * i; var fez := false; var espera_ := 0.0
		while not fez:
			await passa(); a -= vel * dt() * (1.0 + 0.35 * sin(a * 2.0 + i)); espera_ -= dt(); var q := Vector3(cos(a) * 1.08, 0.04, sin(a) * 0.36); f.global_position = c + q; f.rotation.y = atan2(-sin(a) * 1.08, -cos(a) * 0.36) + PI; f.nada(dt())
			var d := Vector2(f.global_position.x - anel.global_position.x, f.global_position.z - anel.global_position.z).length(); m.pede_golpe = d < 0.14 and espera_ <= 0.0
			if not apertou() or espera_ > 0.0: continue
			espera_ = 0.5; Sound.toca("mergulho", -4.0, 1.2); fx.respingo(anel.global_position, Vector3.UP, 3.2, 16, [Color("bfeaff"), Color("5fb0ff")], 0.06, 0.5)
			if d < 0.34: fez = true; anel.acerta(true)
			else:
				anel.acerta(false); a -= 0.7; if erros < (p.get("erra", []) as Array).size(): hud.voz.ja(p.erra[erros][0], p.erra[erros][1])
				erros += 1; vel = maxf(vel * 0.86, 1.0)                                                      # quem erra ganha um peixe mais calmo
		m.pede_golpe = false; Sound.toca("nota", -3.0, PaintGap.ESCALA[i + 1]); hud.palavras.diz("Pescou!", c + Vector3(0, 0.8, 0.3), Color("ffd98a"), 48); f.salta(j.corpo.livro.centro()); var k := str(i + 1); if p.get("falas", {}).has(k): hud.voz.ja(p.falas[k][0], p.falas[k][1])
		await espera(1.1)
	anel.queue_free(); await acaba()

## Um peixe de uma pincelada: corpo, cauda que bate e um olho.
class Peixe extends MeshInstance3D:
	var _im := ImmediateMesh.new()
	var _c: Color
	var _t := 0.0
	func _init(c: Color) -> void: _c = c; mesh = _im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; extra_cull_margin = 1.0; nada(0.0)
	func nada(dt: float) -> void:
		_t += dt; _im.clear_surfaces()
		for camada in 2:                                                                       # o contorno de tinta por baixo, a cor por cima
			var g := 0.022 if camada == 0 else 0.0; _im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
			for i in 17:
				var u := i / 16.0; var w := (0.085 * sin(PI * pow(minf(u / 0.74, 1.0), 0.7)) if u < 0.74 else 0.10 * (u - 0.74) / 0.26) + 0.012 + g; var s := 0.05 * sin(_t * 9.0 - u * 4.0) * u; var z := lerpf(0.24 + g, -0.28 - g, u); var cor := Color("141a40") if camada == 0 else _c.lerp(Color.WHITE, 0.5 if i % 5 == 3 else 0.0)
				for k: float in [-1.0, 1.0]: _im.surface_set_color(cor); _im.surface_add_vertex(Vector3(s + w * k, camada * 0.006, z))
			_im.surface_end()
	func salta(para: Vector3) -> void:
		var de := global_position; var tw := create_tween(); tw.tween_method(func(u: float) -> void: global_position = de.lerp(para, u) + Vector3(0, sin(PI * u) * 0.9, 0); scale = Vector3.ONE * (1.3 - 1.0 * u); nada(0.03), 0.0, 1.0, 0.75); tw.tween_callback(queue_free)
