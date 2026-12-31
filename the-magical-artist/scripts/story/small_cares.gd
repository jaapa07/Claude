extends StoryScene
## Cuidados pequenos (jogada): um traço curto em cada lugar, na ordem que o caminho pede.
## passo: {itens: [{que: "contorno" | "manta", x, z, k, fala: [quem, texto]}]}. O contorno é de quem dormia ali; a manta cobre quem voltou.

const CORES := {"contorno": [Color("7fd0ff"), Color("ffffff")], "manta": [Color("ffb52e"), Color("fff2c8")], "lume": [Color("ffb52e"), Color("fff2c8")], "cerca": [Color("2f7bff"), Color("e6f6ff")]}

func _cena(p: Dictionary) -> void:
	if p.itens[0].que == "cerca": m.get_tree().call_group("cerca_de_tinta", "queue_free")
	for q: Dictionary in p.itens:
		var o := m.bichos.ponto(q.x, q.z); var k: float = q.get("k", 1.0); m.alvo_x = o.x - 0.5; m.alvo_z = minf(o.z + 0.7, 1.4); var sinal := Desenho.new("contorno", k); Game.nivel.add_child(sinal); sinal.global_position = o + Vector3(0, 0.04, 0); sinal.leva(1.0); sinal.fraco(0.32 if q.que in ["contorno", "cerca"] else 0.0)
		while absf(j.global_position.x - o.x) > 1.3 or absf(j.global_position.z - o.z) > 1.9 or not j.livre() or not j.is_on_floor():
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		m.alvo_x = INF; m.alvo_z = 0.0; var d: MeshInstance3D = InkFence.new() if q.que == "cerca" else Desenho.new(q.que, k); Game.nivel.add_child(d); d.global_position = o + Vector3(0, 0.05, 0); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.30, 0.25); plano.rotation.x = -0.75; Game.invocacoes.limpa()
		await m.pegadas.risca(plano, d.traco(), CORES[q.que], d.leva, 0.5); d.leva(1.0); plano.queue_free(); sinal.queue_free(); if q.que == "manta": Sound.toca("folhas", -4.0, 0.9)
		Sound.toca("nota", -4.0, PaintGap.ESCALA[(p.itens as Array).find(q) % 7]); fx.respingo(o + Vector3(0, 0.3, 0.2), Vector3.UP, 2.6, 12, CORES[q.que], 0.06, 0.6)
		if q.que == "lume": _acende(o, k, q.get("sala", 0.3))
		m.pegadas.solta_mao(); if q.has("fala"): hud.voz.fala(q.fala[0], q.fala[1])

## Uma lanterna de papel no chão: acende e o cômodo clareia um pouco.
func _acende(o: Vector3, k: float, claro: float) -> void:
	var l := WorldKit.peca("lanterna_papel"); Game.nivel.add_child(l); l.global_position = o + Vector3(0, 0.40 * k, 0); l.scale = Vector3.ONE * 0.05; l.create_tween().tween_property(l, "scale", Vector3.ONE * 0.9 * k, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	var z := OmniLight3D.new(); Game.nivel.add_child(z); LampReach.liga(z); z.global_position = o + Vector3(0, 0.7, 0.5); z.light_color = Color("ffcf8a"); z.omni_range = 4.6; z.light_energy = 0.0; z.create_tween().tween_property(z, "light_energy", 0.8, 0.6); fx.clarao(o + Vector3(0, 0.5, 0.3), 2.4, 0.6, 0.9, 1.0); if m.sala: m.sala.luz(claro, 1.0)

## O que a mão deixa no chão: a silhueta de quem dormia, ou uma manta de retalhos por cima.
class Desenho extends MeshInstance3D:
	const RETALHOS := ["2f5fa8", "e0a13c", "3f8f8a", "c9603a", "7fb6d9", "f0d9a8"]
	var que := "contorno"
	var esc := 1.0
	var _im := ImmediateMesh.new()
	var _mt := StandardMaterial3D.new()
	func _init(q: String, k: float) -> void: que = q; esc = k; mesh = _im; _mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mt.vertex_color_use_as_albedo = true; _mt.cull_mode = BaseMaterial3D.CULL_DISABLED; _mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; material_override = _mt; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; extra_cull_margin = 1.0
	func fraco(a: float) -> void: _mt.albedo_color.a = a
	func traco() -> PackedVector2Array:
		if que == "lume":
			var c := PackedVector2Array(); for i in 41: c.append(Vector2.from_angle(PI * 0.5 - TAU * 0.96 * i / 40.0) * 0.42 * esc)
			return c
		if que == "manta":
			var l := PackedVector2Array(); for i in 49: var u := i / 48.0; l.append(Vector2(lerpf(-0.80, 0.80, u), 0.26 * sin(u * TAU * 2.0)) * esc)
			return l
		return _gente()
	func _gente() -> PackedVector2Array:                                                   # deitado de lado, a cabeça à esquerda
		var l := Footprints.liso([Vector2(-0.52, -0.06), Vector2(-0.62, -0.17), Vector2(-0.80, -0.14), Vector2(-0.86, 0.03), Vector2(-0.76, 0.17), Vector2(-0.60, 0.14), Vector2(-0.50, 0.10), Vector2(-0.30, 0.24), Vector2(0.05, 0.23), Vector2(0.35, 0.30), Vector2(0.62, 0.18), Vector2(0.84, 0.06), Vector2(0.86, -0.10), Vector2(0.60, -0.14), Vector2(0.20, -0.20), Vector2(-0.25, -0.22), Vector2(-0.50, -0.08)])
		for i in l.size(): l[i] *= esc
		return l
	func leva(u: float) -> void:
		_im.clear_surfaces(); if u < 0.03: return
		if que == "manta": _pano(u)
		elif que == "contorno": _linha(u)
	func _linha(u: float) -> void:
		var p := _gente(); var n := maxi(int(u * (p.size() - 1)), 2); _im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
		for i in n: var t := (p[mini(i + 1, p.size() - 1)] - p[maxi(i - 1, 0)]).normalized().orthogonal() * (0.026 + 0.010 * sin(i * 0.7)); _im.surface_set_color(Color("dff3ff")); _im.surface_add_vertex(Vector3(p[i].x + t.x, 0, -p[i].y - t.y)); _im.surface_set_color(Color("a9d8ff")); _im.surface_add_vertex(Vector3(p[i].x - t.x, 0, -p[i].y + t.y))
		_im.surface_end()
	func _pano(u: float) -> void:
		var h := func(x: float, z: float) -> Vector3: return Vector3(x * esc, (0.04 + 0.40 * pow(maxf(cos(z * PI * 0.5), 0.0), 0.6) * (0.86 + 0.14 * cos(x * 3.0))) * esc, z * 0.52 * esc)
		_im.surface_begin(Mesh.PRIMITIVE_TRIANGLES); var nx := maxi(int(18.0 * u), 1)
		for i in nx:
			for k in 8:
				var x := lerpf(-0.62, 0.86, i / 18.0); var x2 := lerpf(-0.62, 0.86, (i + 0.94) / 18.0 if i % 3 == 2 else (i + 1) / 18.0); var z := lerpf(-1.0, 1.0, k / 8.0); var z2 := lerpf(-1.0, 1.0, (k + (0.90 if k % 2 else 1.0)) / 8.0); var c := Color(RETALHOS[(i / 3 * 2 + k / 2 * 3) % 6]) * (0.70 + 0.30 * (1.0 - absf(z + 0.25))); c.a = 1.0
				if i == 0 or i == 17 or k == 0 or k == 7: c = Color("1a2350")
				var a: Vector3 = h.call(x, z); var b: Vector3 = h.call(x2, z); var d: Vector3 = h.call(x2, z2); var e: Vector3 = h.call(x, z2)
				for v: Vector3 in [a, b, d, a, d, e]: _im.surface_set_color(c); _im.surface_add_vertex(v)
		_im.surface_end()
