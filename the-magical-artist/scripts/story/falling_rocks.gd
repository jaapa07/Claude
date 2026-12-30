extends StoryScene
## A montanha se ajeita: pedras descem a ladeira e ele risca no mapa um telhado para cada uma passar por cima dele.
## passo: {pedras: [{x: onde ele está, n: quantas pedras, gotas}], antes: [quem, texto], bem: [[quem, texto]], mal: [quem, texto], racha: a última se quebra em luta}

const LONGE := 15.0
const RAIO := 0.86
var _obra: MapWork

func _cena(p: Dictionary) -> void:
	var l: Array = p.pedras; var malha := WorldKit.malha("pedregulho"); var bons := 0
	for i in l.size():
		var q: Dictionary = l[i]; var x: float = q.x; m.alvo_x = x
		while j.global_position.x < x - 0.4 or not j.is_on_floor() or not j.livre(): await _quadro()
		m.alvo_x = INF; Sound.toca("golem", -4.0, 0.7); cam.treme(0.5); if i == 0 and p.has("antes"): hud.voz.ja(p.antes[0], p.antes[1])
		m.entra_cena(); var pedras: Array[MeshInstance3D] = []
		for k in int(q.get("n", 1)): var o := WorldKit.peca("pedregulho"); Game.nivel.add_child(o); o.scale = Vector3.ONE * (1.0 + 0.12 * k); o.position = _em(x + LONGE + 5.0 * k); pedras.append(o)
		var ok := await _telhado(x, q, pedras, i); bons += int(ok); var a: Array = p.bem[i % (p.bem as Array).size()] if ok else p.mal; hud.voz.ja(a[0], a[1]); await espera(0.5)
		var fim := i == l.size() - 1; await m.sai_cena(0.7); if not fim: continue
		if p.has("racha"): await _racha(p, x)
	malha = null

func _em(x: float) -> Vector3: return Vector3(x, Game.nivel.terreno(x) + RAIO, 0.0)

func _telhado(x: float, q: Dictionary, pedras: Array[MeshInstance3D], i: int) -> bool:
	var d := {"id": "telhado_%d" % i, "que": "telhado", "de": x - 2.6, "ate": x + 4.2, "sobe_a": 2.9, "guia": [[0.35, 0.55]], "gotas": q.get("gotas", [])}; var w := MapWork.new(d); Game.nivel.add_child(w); _obra = w
	await j.vai_para(Vector3(x, chao(x), 0.3), 3.0); j.vira(Vector3(x + 6.0, 0, 0)); w.enquadra(0.6, 2.3); var s := MapSheet.pega(); await s.abre(w); var e := {"feito": false}
	var risca := func() -> void: await s.risca(Game.auto); e.feito = true
	risca.call(); var vel := 1.5; var bateu := false; var saltou := false
	while not e.feito:                                                                       # enquanto ele risca, o mundo anda devagar
		await _quadro(); var dt := m.get_physics_process_delta_time()
		for o in pedras: _rola(o, o.position.x - vel * dt, dt)
		if pedras[0].position.x < x + 5.4: vel = 0.12                                           # chegou perto demais: a tinta segura um pouco
		if pedras[0].position.x < x + 4.4 and not bateu: bateu = true; Game.jogador.vida = maxf(Game.jogador.vida - 8.0, 1.0); Game.mudou.emit(); Sound.toca("dano"); cam.treme(0.6)
	w.feita = true; w.tem = w.ate + 1.0; s.comemora(); await s.fecha(); hud.voz.limpa(); vel = 7.5; var h := pedras.map(func(_o: Node3D) -> float: return 0.0); var vy := h.duplicate(); var some := 0
	while some < pedras.size():
		await _quadro(); var dt := m.get_physics_process_delta_time(); some = 0
		for k in pedras.size():
			var o := pedras[k]; var nx := o.position.x - vel * dt
			if nx < w.de - 11.0: some += 1; o.visible = false; continue
			if nx > w.de and nx < w.ate:
				if not saltou: saltou = true; Sound.toca("quebra_madeira", -6.0, 0.7)
				_gira(o, nx, dt); o.position = Vector3(nx, w.em(nx) + RAIO, 0); vy[k] = 2.2; cam.treme(0.22); if randf() < 0.3: fx.respingo(o.position - Vector3(0, RAIO, 0), Vector3.UP, 2.4, 5, InkFx.AZUL, 0.08, 0.5)
			else:                                                                              # saiu do telhado: voa por cima dele e cai lá atrás
				vy[k] = float(vy[k]) - 15.0 * dt if nx < w.de else 0.0; var solo := Game.nivel.terreno(nx) + RAIO; var y := maxf(o.position.y + float(vy[k]) * dt, solo) if nx < w.de else solo
				if y <= solo and o.position.y > solo + 0.05 and nx < w.de: Sound.toca("pancada", -2.0, 0.7); cam.treme(0.4); fx.respingo(Vector3(nx, solo - RAIO, 0.6), Vector3.UP, 3.4, 12, [Color("8a7a9a"), Color("5a4a6a")], 0.12, 0.7)
				_gira(o, nx, dt); o.position = Vector3(nx, y, 0)
	for o in pedras: o.queue_free()
	w.apaga(w.de - 1.0, w.ate + 1.0); m.get_tree().create_timer(1.4, false).timeout.connect(w.queue_free); return not bateu

func _gira(o: MeshInstance3D, nx: float, _dt: float) -> void: o.rotate_z((o.position.x - nx) / RAIO)
func _rola(o: MeshInstance3D, nx: float, dt: float) -> void: _gira(o, nx, dt); o.position = _em(nx)

## A última não era pedra: cai na frente dele, racha, e os pedaços têm olho.
func _racha(p: Dictionary, x: float) -> void:
	var o := WorldKit.peca("pedregulho"); Game.nivel.add_child(o); o.scale = Vector3.ONE * 1.25; var alvo := _em(x + 5.0) + Vector3(0, 0.3, 0); o.position = alvo + Vector3(3.0, 9.0, 0); var tw := o.create_tween(); tw.tween_property(o, "position", alvo, 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); await tw.finished
	Sound.toca("golem", 0.0, 0.8); cam.treme(0.9); fx.onda(alvo - Vector3(0, 1.0, 0), 3.2, Color("dfe8f2"), 0.7, 0.16); if p.racha.has("fala"): hud.voz.ja(p.racha.fala[0], p.racha.fala[1])
	await espera(0.8); fx.respingo(alvo, Vector3.UP, 5.0, 26, InkFx.SOMBRA, 0.14, 0.9); o.queue_free(); await m._luta(p.racha.luta)

func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
