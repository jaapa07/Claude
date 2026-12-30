extends StoryScene
## Alguém tem um mapa igual: um risco preto atravessa o papel e a ponte se desfaz com ele em cima. Ele remenda antes que a outra mão chegue.
## passo: {id: a ponte, buraco: [x0, x1], falas: {corta, remenda, corre, fim: [[quem, texto]...]}}

func _cena(p: Dictionary) -> void:
	var w: MapWork = m.mundo.lacunas[p.id]; var f: Dictionary = p.falas; var a: float = p.buraco[0]; var b: float = p.buraco[1]; m.entra_cena(); j.velocity = Vector3.ZERO; j.vira(Vector3(b, 0, 0.5))
	var s := MapSheet.pega(); var o := MapWork.new({"id": "remendo", "que": "travessia", "de": a, "ate": b, "guia": [[0.5, 0.45]], "gotas": [0.3, 0.7]}); Game.nivel.add_child(o); var meio := (w.de + w.ate) / 2.0
	s.fica = true; await s.abre(MapSheet.vista(w.de, w.ate, w.ya, w.yb)); o.enquadra(0.9, 2.6); hud.voz.ja(f.corta[0], f.corta[1])
	await s.risco_preto(_corte((a + b) / 2.0, w), 1.1); w.apaga(a, b); await espera(0.8); await s.risco_preto(_corte(w.de + 1.2, w), 0.8); w.apaga(w.de, w.de + 2.0); await espera(0.7); await s.fecha()
	cam.cena(Vector3(meio, w.em(meio) + 1.9, 9.6), Vector3(meio + 0.3, w.em(meio) + 0.8, 0), 0.8, 40.0); await falas(f.remenda); hud.cala()
	o._mede(m.mundo); o.enquadra(0.6, 2.4); s.fica = true; await s.abre(o); var e := {"feito": false}; var x := w.de + 2.0; var t := 0.0; var fim := j.global_position.x - 1.3
	var risca := func() -> void: await s.risca(Game.auto); e.feito = true
	risca.call()
	while not e.feito:                                                                       # a outra mão vem apagando por trás, tábua por tábua
		await _quadro(); t += m.get_physics_process_delta_time(); if t > 0.75 and x < fim: t = 0.0; w.apaga(x, x + 0.5); x += 0.5
	await o.firma(s); await s.fecha(); hud.voz.ja(f.corre[0], f.corre[1]); await m.sai_cena(0.5); var lim := j.limite; m.alvo_x = w.ate + 2.2; j.limite = Vector2(x + 0.3, lim.y); t = 0.0; var passou := 0.0
	while j.global_position.x < w.ate + 1.6 or not j.is_on_floor():
		await _quadro(); var dt := m.get_physics_process_delta_time(); t += dt; passou += dt
		if t > 0.16 and x < j.global_position.x - 1.5 and x < w.ate: t = 0.0; w.apaga(x, x + 0.5); if x > a - 0.6: o.apaga(x, x + 0.5)
		if x < j.global_position.x - 1.5: x += dt * 3.6
	w.apaga(w.de - 1.0, w.ate + 1.0); o.apaga(a - 1.0, b + 1.0); j.limite = lim; m._limites(); m.alvo_x = INF; await espera(0.5); hud.voz.ja(f.fim[0], f.fim[1])
	m.mundo.feitos.erase(o); m.get_tree().create_timer(1.5, false).timeout.connect(o.queue_free); m.get_tree().create_timer(1.5, false).timeout.connect(w.some); Game.dados.mapa.erase("remendo"); m._muro_atras(w.ate - 0.2)

func _corte(x: float, w: MapWork) -> Array:
	var l := []; for i in 13: var u := i / 12.0; l.append(Vector2(x + 0.5 * sin(u * 9.0) + (u - 0.5) * 1.2, w.em(x) + 2.0 - 4.0 * u))
	return l
func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
