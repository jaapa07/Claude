extends StoryScene
## Coisas enterradas (jogada). O pincel fareja: quanto mais perto, mais depressa ele bate. Em cima do lugar, uma volta em espiral abre a terra.
## passo: {itens: [{x, z, peca, k, fala}], pede: texto}. Com `falsos` [[x, z]...], os montes já se veem, só um presta, e quem sabe qual é (`aponta`, id de uma sombra) mostra do jeito dela.

const TERRA := [Color("e0a13c"), Color("fff2c8")]
const ZONAS := [[1.9, "quente", "ffb347"], [4.2, "morno", "ffe2a0"], [99.0, "frio", "9fd2ff"]]
var _bate := 0.0
var _zona := -1
var _mostra := 0.8

func _cena(p: Dictionary) -> void:
	m.get_tree().call_group("desenterrado", "queue_free")
	if p.has("falsos"): await _qual(p); return
	for q: Dictionary in p.itens: var k := Monte.new(); _planta(k, q.x, q.z, 0.0); _zona = -1; await _ate([k], k.global_position, true); await _cava(k, q)

func _planta(k: Monte, x: float, z: float, u: float) -> void: Game.nivel.add_child(k); k.add_to_group("desenterrado"); k.global_position = m.bichos.ponto(x, z) + Vector3(0, 0.02, 0); k.scale = Vector3.ONE * maxf(u, 0.001)

## Um certo entre iguais.
func _qual(p: Dictionary) -> void:
	var q: Dictionary = p.itens[0]; var certo := Monte.new(); _planta(certo, q.x, q.z, 1.0); var l: Array = [certo]; for f: Array in p.falsos: var k := Monte.new(); _planta(k, f[0], f[1], 1.0); l.append(k)
	var erra: bool = Game.pedido("erra") or Game.pedido("ritmo")
	while true:
		var alvo: Monte = l[1] if erra and l.size() > 1 else certo; erra = false; var k: Monte = await _ate(l, alvo.global_position, false, p.get("aponta", ""), certo)
		if k == certo: await _cava(k, q); break
		l.erase(k); await _cava(k, {"fala": p.erra}); m.sustos += 1
	for k: Monte in l: if is_instance_valid(k) and k != certo: k.some()

## Anda até um dos montes. Devolve o que ele escolheu.
func _ate(l: Array, o: Vector3, fareja: bool, quem := "", certo: Monte = null) -> Monte:
	m.alvo_x = o.x; m.alvo_z = clampf(o.z + 0.75, -1.4, 1.4)
	while true:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var v := m.bichos.quem(quem) if quem != "" else null
		if v and certo: _aponta(v, certo, dt)
		for k: Monte in l:
			var e := k.global_position - j.global_position; var d := Vector2(e.x, e.z).length()
			if fareja: _sente(d, dt); k.scale = Vector3.ONE * move_toward(k.scale.x, clampf((2.6 - d) / 1.2, 0.001, 1.0), dt * 3.0)
			if d < 1.2 and j.livre() and j.is_on_floor(): m.alvo_x = INF; m.alvo_z = 0.0; return k
	return null

func _sente(d: float, dt: float) -> void:
	_bate -= dt; if _bate < 0.0: _bate = clampf(d * 0.16, 0.14, 1.1); Sound.toca("nota", -9.0, clampf(1.7 - d * 0.11, 0.6, 1.7)); fx.respingo(j.corpo.ponta_da_pena(), Vector3.UP, 1.6, 3, InkFx.AZUL, 0.05, 0.4)
	var z := 0 if d < ZONAS[0][0] else 1 if d < ZONAS[1][0] else 2
	if z != _zona: _zona = z; hud.palavras.diz(ZONAS[z][1], j.centro() + Vector3(0, 1.2, 0.2), Color(ZONAS[z][2]), 40, 0.8)

## Ela não fala: vira para o lugar, dá um pulinho e um fiapo de luz sai da mão.
func _aponta(v: ShadePerson, k: Monte, dt: float) -> void:
	var d := k.global_position - v.global_position; v.rotation.y = lerp_angle(v.rotation.y, atan2(d.x, d.z), 1.0 - exp(-dt * 6.0)); _mostra -= dt; v.modelo.position.y = 0.16 * maxf(sin(maxf(_mostra - 0.9, 0.0) * TAU * 2.0), 0.0)
	if _mostra < 0.0: _mostra = 1.5; Sound.toca("nota", -8.0, 1.5); var de := v.global_position + Vector3(0, 0.9, 0.2); for i in 5: fx.respingo(de.lerp(de + d.normalized() * 1.6, i / 5.0), d.normalized() + Vector3(0, 0.2, 0), 2.6, 4, TERRA, 0.06, 0.5)

func _cava(k: Monte, q: Dictionary) -> void:
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = k.global_position + Vector3(0, 0.34, 0.2); plano.rotation.x = -0.7; var t := PackedVector2Array(); for i in 57: var u := i / 56.0; t.append(Vector2.from_angle(PI * 0.5 - u * TAU * 1.75) * lerpf(0.62, 0.10, u))
	await m.pegadas.risca(plano, t, TERRA, k.abre, 0.55); plano.queue_free(); Sound.toca("folhas", -2.0, 0.8); fx.respingo(k.global_position + Vector3(0, 0.2, 0.1), Vector3.UP, 4.4, 22, [Color("6b4a35"), Color("c9603a")], 0.09, 0.7)
	if q.has("peca"):
		var c := Node3D.new(); Game.nivel.add_child(c); c.add_to_group("desenterrado"); c.global_position = k.global_position + Vector3(0, -0.6, 0.05); var o := WorldKit.peca(q.peca); c.add_child(o); o.scale = Vector3.ONE * float(q.get("k", 0.7)); fx.clarao(k.global_position + Vector3(0, 0.7, 0.3), 1.8, 0.5, 0.9, 1.0)
		var tw := c.create_tween().set_parallel(); tw.tween_property(c, "global_position:y", k.global_position.y + 0.42, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(c, "rotation:y", TAU, 0.9); tw.chain().tween_property(c, "global_position:y", k.global_position.y + 0.02, 0.35).set_delay(0.5); await m.get_tree().create_timer(0.7 if not Game.auto else 0.2, false).timeout; Sound.toca("premio", -5.0)
	m.pegadas.solta_mao(); if q.has("fala"): hud.voz.fala(q.fala[0], q.fala[1])

## A terra mexida: um montinho com folhas, que a espiral desmancha.
class Monte extends MeshInstance3D:
	func _init() -> void:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var r := RandomNumberGenerator.new(); r.seed = 7
		var h := func(a: int, b: int) -> Vector3: var ang := TAU * a / 14.0; var q := b / 4.0; return Vector3(cos(ang) * q * 0.62 * (1.0 + 0.10 * sin(ang * 3.0)), 0.20 * (1.0 - q * q) + 0.02 * sin(ang * 5.0 + b), sin(ang) * q * 0.42)
		for a in 14:
			for b in 4:
				var c := Color("7a5338").lerp(Color("3d2a2c"), b / 4.0) * (0.9 + 0.2 * r.randf())
				for v: Vector3 in [h.call(a, b), h.call(a + 1, b + 1), h.call(a, b + 1), h.call(a, b), h.call(a + 1, b), h.call(a + 1, b + 1)]: st.set_color(c); st.add_vertex(v)
		for i in 9:
			var o := Vector3(r.randf_range(-0.5, 0.5), 0.19, r.randf_range(-0.25, 0.3)); o.y = 0.21 - 0.42 * absf(o.x) * absf(o.x) - 0.5 * o.z * o.z; var g := Vector2.from_angle(r.randf() * TAU) * 0.10; var n := Vector2(-g.y, g.x) * 0.45; var c := Color(["c9603a", "e0a13c", "3f8f8a"][i % 3])
			for v: Vector2 in [g, n, -g, g, -g, -n]: st.set_color(c); st.add_vertex(o + Vector3(v.x, 0.02, v.y))
		mesh = st.commit(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	func abre(u: float) -> void: scale = Vector3(1.0 + 0.35 * u, maxf(1.0 - u, 0.05), 1.0 + 0.35 * u)
	func some() -> void: var tw := create_tween(); tw.tween_property(self, "scale", Vector3.ONE * 0.01, 0.4); tw.tween_callback(queue_free)
