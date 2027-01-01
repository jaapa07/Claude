extends "res://scripts/story/moment.gd"
## A avó que abraça o neto, e pede para ser a última (capítulo 23, jogada). É uma cena parada em que nenhum detalhe deve mudar: qualquer um que o jogador escolha, ela segura o pincel.
## passo: {id, chega, nega: [[quem, texto]...] por detalhe, ve: falas, conta: falas, olha: falas do pé, pede: falas, antes: falas do presente, depois: falas, pena: falas, fim: falas}
func _cena(p: Dictionary) -> void:
	var d := MomentStage.dados(p.id); var o := MomentStage.lugar(p.id); hud.objetivo(Cast.texto(p.objetivo)); var achou := false
	while not achou:
		await passa(); m.alvo_x = o.x - 1.2; var perto := absf(o.x - 1.2 - j.global_position.x) < 1.5 and j.livre() and j.is_on_floor(); m.convite_extra = "Entrar na cena" if perto else ""; achou = perto and Input.is_action_just_pressed("usar")
	m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); m.entra_cena(); hud.cala(); var c := o + Vector3(0.1, 0, 0); var g: Array = MomentStage.cenas[p.id].gente; var neto: FrozenPerson = g[1]
	for v: Villager in m.gente.values(): v.segue(0.0)
	cam.cena(c + Vector3(-0.7, 1.55, 6.5), c + Vector3(-0.55, 0.42, 0), 1.2, 42.0); _arruma(o.x - 3.3); await j.vai_para(Vector3(o.x - 2.2, chao(o.x - 2.2), -1.2), 2.8); j.vira(c); var q := MomentStage.Quadro.new(); m.add_child(q); q.abre(1.2); MomentStage.respira(p.id, true); Sound.musica("triste", 2.0); await espera(1.3); await falas(p.chega); hud.cala()
	# ---- o jogador tenta; ela não deixa
	var qual := await _escolhe(p.id, d); m.entra_cena(); await falas([p.nega[qual]]); await falas(p.ve); hud.cala()
	# ---- o pé: todos têm a marca do cinzel, menos ele, que é inteiro de cinzel
	var pe := neto.global_position + Vector3(0, 0.16, 0); cam.cena(pe + Vector3(0.1, 0.50, 2.6), pe + Vector3(-0.05, -0.18, 0), 1.6, 36.0); await falas(p.olha); hud.cala(); var ro := neto.cabeca(); cam.cena(ro + Vector3(0.1, 0.25, 2.9), ro + Vector3(-0.15, -0.38, 0), 2.0, 36.0); neto.create_tween().tween_method(neto.geada, 1.0, 1.55, 1.6); Sound.toca("seca", -9.0, 1.3); await falas(p.conta); hud.cala()
	cam.cena(c + Vector3(-0.6, 1.45, 6.1), c + Vector3(-0.45, 0.42, 0), 1.6, 42.0); await falas(p.pede); hud.cala()
	# ---- um detalhe que ela deixa: uma luz para esperar
	await falas(p.antes); hud.cala(); var l := o + Vector3(1.55, 1.35, 0.1); var la := WorldKit.peca("lanterna_papel"); Game.nivel.add_child(la); la.global_position = l; la.scale = Vector3.ONE * 0.02; var luz := OmniLight3D.new(); luz.light_color = Color("ffc46a"); luz.omni_range = 5.0; luz.light_energy = 0.0; la.add_child(luz)
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = l + Vector3(0, 0, 0.3); var tr := PackedVector2Array(); for i in 37: var a := PI * 0.5 - TAU * i / 36.0; tr.append(Vector2(0.24 * cos(a), 0.30 * sin(a)))
	cam.cena(c + Vector3(-0.55, 1.5, 6.5), c + Vector3(-0.45, 0.50, 0), 0.9, 42.0); m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [tr], func(u: float) -> void: la.scale = Vector3.ONE * maxf(0.02, u); luz.light_energy = 1.6 * u, 0.6); m.rito.guarda(); plano.queue_free(); la.scale = Vector3.ONE; luz.light_energy = 1.6; Sound.toca("lanterna"); fx.clarao(l + Vector3(0, 0, 0.3), 2.6, 0.7, 0.9, 1.1); j.corpo.base("loco", 0.3); await espera(0.5); await falas(p.depois); hud.cala()
	# ---- a pena dele
	var pena := quadro(load("res://assets/parchment/pena.png"), Vector2(0.42, 0.42)); Game.nivel.add_child(pena); var de: Vector3 = (g[0] as FrozenPerson).cabeca() + Vector3(0.25, -0.35, 0.3); pena.global_position = de; Sound.toca("fio"); await falas(p.pena); hud.cala(); var tw := pena.create_tween(); tw.tween_method(func(u: float) -> void: pena.global_position = de.lerp(j.centro() + Vector3(0.2, 0.1, 0.3), u) + Vector3(0, 0.5 * sin(PI * u), 0); pena.rotation.z = sin(u * 9.0) * 0.4, 0.0, 1.0, 1.3); await tw.finished
	fx.clarao(j.centro() + Vector3(0, 0, 0.4), 2.0, 0.4, 1.0, 1.2); pena.queue_free(); Game.dados.penas = int(Game.dados.penas) + 1; Sound.toca("premio", -3.0); await falas(p.fim); hud.cala(); MomentStage.respira(p.id, false); q.fecha(); await espera(0.7); await m.sai_cena(0.6); await m._usa_pena()
	var k := 1.5; for v: Villager in m.gente.values(): v.segue(k); k += 1.05
