extends StoryScene
## Atravessar o branco (capítulo 22, jogada). Enquanto o sino toca, o ar abre e dá para andar; quando ele cala, vem o vento branco e é preciso estar encostado numa pedra.
## Ninguém perde: o vento só empurra de volta e esfria. passo: {ate, abrigos: [x de cada pedra], toca: segundos de ar aberto, cala: segundos de vento, falas: {"1": [quem, texto]...} (na rajada n), vulto: em qual rajada a Fera passa ao longe}
const FOLGA := 1.3                              # o sino calou: um instante para chegar na pedra
var _ab: Array = []

func _cena(p: Dictionary) -> void:
	_ab = p.abrigos; var ate: float = p.ate; var toca: float = p.get("toca", 4.2); var cala: float = p.get("cala", 2.8); var n := 0; var t := 0.0; var fase := 0; var blim := 0.0; var k := 0.0; var fio := 0.0
	var cl := CanvasLayer.new(); cl.layer = -1; m.add_child(cl); var v := ColorRect.new(); v.set_anchors_preset(Control.PRESET_FULL_RECT); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; v.color = Color(0.93, 0.96, 1.0, 0.0); cl.add_child(v); var marcas: Array = []; var fera: BeastBoss = null
	for x: float in _ab: var s := quadro(Bonfire._luz_no_chao().albedo_texture, Vector2(3.8, 3.0)); (s.material_override as StandardMaterial3D).albedo_color = Color(0.10, 0.24, 0.95, 0.0); Game.nivel.add_child(s); s.rotation.x = -PI / 2; s.position = Vector3(x - 1.3, chao(x - 1.3) + 0.05, -0.5); marcas.append(s)
	_blem(0)
	while j.global_position.x < ate - 0.4 or fase == 2:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if m.em_cena(): v.color.a = move_toward(v.color.a, 0.0, 0.03); k = v.color.a; continue      # acendendo um fogo ou pintando um baú, o vento espera
		var dt := m.get_physics_process_delta_time(); t += dt; var x := j.global_position.x; var seguro := _abrigado(x); var perto := _proximo(x)
		match fase:
			0:
				blim += dt; if blim > 1.35 and t < toca - 0.5: blim = 0.0; _blem(int(t / 1.35) % 3)
				if t > toca: fase = 1; t = 0.0; n += 1; Sound.toca("vento", -3.0, 0.8); if p.get("falas", {}).has(str(n)): hud.voz.ja(p.falas[str(n)][0], p.falas[str(n)][1])
			1: if t > FOLGA: fase = 2; t = 0.0; Sound.toca("vento", 2.0, 0.6); cam.treme(0.2)
			2:
				if int(p.get("vulto", 0)) == n and fera == null: fera = BeastBoss.atriz(Game.nivel, Vector3(x + 9.0, chao(x + 9.0), -7.5), -1.0); fera.toca("anda", 0.0, 0.9); fera.vel = Vector3(-4.2, 0, 0); fera.yaw = deg_to_rad(-84.0); Sound.toca("passo_golem", -9.0, 1.3)
				if not seguro: j.move_and_collide(Vector3(-6.4 * dt, 0, 0)); Game.nivel.gelo.valor = minf(Game.nivel.gelo.valor + 16.0 * dt, 96.0)
				if t > cala: fase = 0; t = 0.0; blim = 0.0; _blem(0)
		if fera and fase != 2: fera.queue_free(); fera = null
		k = move_toward(k, [0.0, 0.34, 0.60 if seguro else 0.80][fase] * (0.72 if fera else 1.0), dt * 1.1); v.color.a = k
		fio -= dt * (1.0 if fase == 0 else 7.0); if fio <= 0.0: fio = 0.16; fx.respingo(Vector3(x + randf_range(-1.0, 9.0), chao(x) + randf_range(0.2, 3.0), randf_range(-1.5, 2.5)), Vector3(-1, 0.05, 0), 9.0 if fase else 2.0, 3, [Color("ffffff"), Color("e4effa")], 0.10, 0.9, 0.1)
		for i in marcas.size(): (marcas[i].material_override as StandardMaterial3D).albedo_color.a = move_toward((marcas[i].material_override as StandardMaterial3D).albedo_color.a, 1.0 if fase > 0 and absf(float(_ab[i]) - x) < 11.0 else 0.0, dt * 3.0)
		m.alvo_x = ate if fase == 0 and (perto == INF or (perto - 1.3 - x) / 4.6 < toca + FOLGA - t) else x if seguro and fase > 0 else perto - 1.3 if perto != INF and fase < 2 else _tras(x)
		if fase == 0 and m.alvo_x == ate and perto != INF and (perto - 1.3 - x) < 0.6 and _depois(x) != INF and (_depois(x) - 1.3 - x) / 4.6 > toca - t: m.alvo_x = x       # não dá tempo de chegar na próxima: espera
	m.alvo_x = INF; for s: MeshInstance3D in marcas: s.queue_free()
	if fera: fera.queue_free()
	var tw := m.create_tween(); tw.tween_property(v, "color:a", 0.0, 0.8); tw.tween_callback(cl.queue_free)

func _abrigado(x: float) -> bool: return _ab.any(func(a: float) -> bool: return x > a - 2.8 and x < a + 0.2)
func _proximo(x: float) -> float:
	for a: float in _ab: if a - 1.3 > x - 1.2: return a
	return INF
func _depois(x: float) -> float:
	var q := _proximo(x); for a: float in _ab: if a > q: return a
	return INF
func _tras(x: float) -> float:
	var r := x; for a: float in _ab: if a - 1.3 < x + 1.5: r = a - 1.3
	return r

## Três notas graves, lá do alto: cada uma abre um anel no ar, na direção de onde vem.
func _blem(i: int) -> void: Sound.toca("nota", 1.0, [0.42, 0.50, 0.37][i]); Sound.toca("nota_alta", -12.0, [0.42, 0.50, 0.37][i]); var p := j.global_position + Vector3(6.5, 3.4, -3.0); fx.onda(p, 3.4, Color("ffd588"), 1.2, 0.07); fx.respingo(p, Vector3.UP, 1.4, 6, [Color("ffd588"), Color("fff2c8")], 0.07, 1.2, 0.2)
