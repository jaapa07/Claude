extends StoryScene
## Correr atrás da raposa pelos telhados, sem livro (capítulo 20, jogada). Ela vai na frente, espera quem fica para trás e derruba a neve dos beirais. Ninguém perde a corrida.
## passo: {ate, frente: quantos metros à frente, falas: [[x, quem, texto]...], neve: segundos entre um monte e outro (0 = nenhum), leva: [[quem, texto], [quem, texto]] ditas no 1º e no 3º monte que o acertam}
const CAI := 1.05
var _montes: Array = []                                                                  # [nó, sombra, t]
var _derrubou := 0
var _leva: Array = []

func _cena(p: Dictionary) -> void:
	_leva = p.get("leva", []); var ate: float = p.ate; var r := WhiteFox.new(0.5); Game.nivel.add_child(r); var x0 := j.global_position.x; r.global_position = Vector3(x0 + 4.5, chao(x0 + 4.5), -0.6); r.rotation.y = PI / 2; var frente: float = p.get("frente", 5.6); var ditas := {}; var vx := 0.0; var cada: float = p.get("neve", 3.6); var proxima := cada * 0.7; var pulo := 0.0
	Sound.musica("cacada", 0.8); m.alvo_x = ate
	while j.global_position.x < ate - 0.5 or not j.is_on_floor():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var x := j.global_position.x; var q := r.global_position; m.alvo_x = ate; var falta := minf(x + frente, ate + 5.0) - q.x; var quer := clampf(falta * 3.0, 0.0, 9.5) if falta > 0.3 else 0.0; vx = move_toward(vx, quer, dt * 26.0); var nx := q.x + vx * dt
		var b := Game.nivel.buraco_em(nx); var solo := chao(nx) if b.is_empty() else maxf(chao(float(b[0]) - 0.1), chao(float(b[1]) + 0.1)); if not b.is_empty() and vx < 5.0: vx = 5.0          # no meio do vão ela não para
		var sobe := Game.nivel.buraco_em(nx + 0.9).is_empty() == false or not b.is_empty() or absf(chao(nx + 0.7) - chao(nx)) > 0.5; pulo = move_toward(pulo, 1.0 if sobe else 0.0, dt * 4.0); r.global_position = Vector3(nx, lerpf(q.y, solo + 1.0 * pulo, 1.0 - exp(-dt * 12.0)), lerpf(q.z, -0.5 + 0.6 * sin(nx * 0.35), 0.1))
		if pulo > 0.35: r.corpo.toca("salto", 0.1)
		elif vx > 0.8: r.corpo.passo(vx); r.rotation.y = lerp_angle(r.rotation.y, PI / 2, 0.2)
		else: r.corpo.toca("sentado", 0.3); r.rotation.y = lerp_angle(r.rotation.y, -PI / 3, 0.08)
		if vx > 3.0 and randf() < dt * 9.0: fx.respingo(r.global_position + Vector3(-0.3, 0.35, 0), Vector3(-1, 0.5, 0), 1.6, 2, [Color("ff9a3a"), Color("ffd08a"), Color("ffffff")], 0.08, 0.9)
		for f: Array in p.get("falas", []): if x > float(f[0]) and not ditas.has(f[2]): ditas[f[2]] = true; hud.voz.ja(f[1], f[2])
		proxima -= dt
		if cada > 0.0 and proxima <= 0.0 and j.velocity.x > 1.5 and x < ate - 5.0:
			var ax := x + 3.4; if Game.nivel.buraco_em(ax - 1.0).is_empty() and Game.nivel.buraco_em(ax + 1.0).is_empty(): proxima = cada; _solta(ax)
		_cai(dt)
	m.alvo_x = INF; for o: Array in _montes: o[0].queue_free(); o[1].queue_free()
	r.foge(Vector3(r.global_position.x + 9.0, chao(r.global_position.x + 9.0) + 1.2, -6.4), 1.4); var fica := r; m.get_tree().create_timer(1.5, false).timeout.connect(func() -> void: if is_instance_valid(fica): fica.queue_free())
	Sound.musica(p.get("depois", "triste"), 1.6)

## Um monte de neve se solta: a sombra avisa onde cai.
func _solta(x: float) -> void:
	var o := Node3D.new(); Game.nivel.add_child(o); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("eef4fb")
	for k in 4: var e := MeshInstance3D.new(); var b := SphereMesh.new(); b.radius = 0.40 - 0.06 * k; b.height = b.radius * 1.7; b.radial_segments = 9; b.rings = 5; e.mesh = b; e.material_override = mt; e.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(e); e.position = [Vector3.ZERO, Vector3(0.34, 0.10, 0.1), Vector3(-0.32, 0.06, 0.05), Vector3(0.05, 0.30, 0)][k]
	o.position = Vector3(x, chao(x) + 7.0, 0.1); var s := quadro(UiKit.tx("respingo.png"), Vector2(1.9, 1.5)); (s.material_override as StandardMaterial3D).albedo_color = Color(0.16, 0.22, 0.42, 0.0); Game.nivel.add_child(s); s.rotation.x = -PI / 2; s.position = Vector3(x, chao(x) + 0.05, 0.1); _montes.append([o, s, 0.0]); Sound.toca("raspa", -8.0, 0.8)

func _cai(dt: float) -> void:
	for o: Array in _montes.duplicate():
		o[2] += dt; var u := clampf(float(o[2]) / CAI, 0.0, 1.0); var no: Node3D = o[0]; var y := chao(no.position.x); no.position.y = lerpf(y + 7.0, y + 0.25, u * u); no.rotation.z += dt * 2.0; var s: MeshInstance3D = o[1]; (s.material_override as StandardMaterial3D).albedo_color.a = 0.60 * u; s.scale = Vector3.ONE * lerpf(0.5, 1.0, u)
		if u < 1.0: continue
		var p := no.position; fx.respingo(p, Vector3.UP, 4.2, 22, [Color("ffffff"), Color("dcebf8"), Color("b9d2ec")], 0.17, 0.8); fx.onda(Vector3(p.x, y + 0.05, p.z), 1.6, Color("ffffff"), 0.4, 0.16); Sound.toca("pouso", -3.0, 0.8); _montes.erase(o); no.queue_free(); s.queue_free()
		if absf(j.global_position.x - p.x) < 0.95 and j.global_position.y < y + 1.2 and j.estado != PlayerController.ESQUIVA: j.velocity.x *= 0.15; cam.treme(0.35); _derrubou += 1; _fala_da_neve()

func _fala_da_neve() -> void: var i := [1, 3].find(_derrubou); if i >= 0 and i < _leva.size(): hud.voz.fala(_leva[i][0], _leva[i][1])
