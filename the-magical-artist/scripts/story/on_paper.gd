extends StoryScene
## Em cima do papel (capítulo 15): a luta no salão dos rolos, com dois rolos estendidos no chão. Bater no carretel enrola na hora; sozinho, ele treme antes.
## passo: {rolos: [[casa, fim, segundos aberto, atraso]], objetivo, luta: passo "luta", falas: {chega, avisa, enrolou, ele, tonto, fim: [quem, texto]}}
var _rolos: Array = []
var _disse := {}

func _cena(p: Dictionary) -> void:
	for q: Array in p.rolos:
		var r := FightScroll.new(q[0], q[1], q[2], q[3]); Game.nivel.add_child(r); _rolos.append(r)
		r.avisou.connect(func() -> void: _fala(p, "avisa")); r.levou_ele.connect(func() -> void: _fala(p, "ele")); r.enrolou.connect(func(e: InkEnemy) -> void: _fala(p, "enrolou" if e.tipo == "papel" else "tonto"))
	var obj := hud.objetivo_atual(); _fala(p, "chega"); hud.objetivo(p.objetivo); hud.dica("atacar", "Bata no carretel: o papel enrola"); m.get_tree().create_timer(9.0, false).timeout.connect(hud.tira_dica)
	var fim := [false]; var vigia := func() -> void: await m._luta(p.luta); fim[0] = true
	vigia.call()
	var fora: Array = []
	while not fim[0]:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		for q: String in m.gente: if m.gente[q].visible and absf(m.gente[q].global_position.x - m.get_viewport().get_camera_3d().global_position.x) > 9.5: m.gente[q].visible = false; fora.append(q)      # quem saiu da tela espera lá fora: a luta já é cheia para o telefone
		m.pede_salto = _rolos.any(func(r: FightScroll) -> bool: return r.estado == "corre" and r.em_cima(j.global_position.x) and absf(r.rolo_x() - j.global_position.x) < 2.6)
	for q: String in fora: if m.gente.has(q): m.gente[q].visible = true
	m.pede_salto = false; hud.tira_dica(); _fala(p, "fim"); hud.objetivo(obj)
	for r: FightScroll in _rolos:
		r.acaba = true; if r.estado in ["aberto", "avisa"]: r._vai("corre")

func _fala(p: Dictionary, q: String) -> void:
	if _disse.has(q) or not p.falas.has(q): return
	_disse[q] = true; hud.voz.ja(p.falas[q][0], p.falas[q][1])
