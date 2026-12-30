extends StoryScene
## Alguém pede para tirar a máscara. A tinta que a segura corre pelas bordas: o jogador a solta, um lado de cada vez.
## passo: {id, antes, tracos: [[quem, texto], [quem, texto]], cai: [[quem, texto]], fica: "ajoelhada"}

func _cena(p: Dictionary) -> void:
	var c := m.festa.quem(p.id) as FestivalBody; if c == null: return
	var l := signf(j.global_position.x - c.global_position.x); if l == 0.0: l = -1.0
	var pe := c.global_position + Vector3(l * 1.35, 0, 0.55); await j.vai_para(pe, 2.6); j.vira(c.global_position); c.create_tween().tween_property(c, "rotation:y", 0.35 * l, 0.4); await espera(0.45); var r := c.rosto(); cam.cena(r + Vector3(0.45 * l, 0.12, 3.0), r + Vector3(0.40 * l, -0.12, 0), 1.0, 34.0); await falas(p.get("antes", [])); hud.cala()
	r = c.rosto(); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = r + Vector3(0, 0, 0.34); var tr: Array = []
	for s: float in [-1.0, 1.0]:
		var a := PackedVector2Array(); for i in 33: var k := PI * 0.5 + s * PI * 0.94 * i / 32.0; a.append(Vector2(cos(k) * 0.27, sin(k) * 0.33))
		tr.append(a)
	var diz_ := func(i: int) -> void:
		if i < (p.tracos as Array).size(): hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
		if i == 1: c.quebra(1); Sound.toca("racha_mascara", -4.0)
	m.rito.sozinho = Game.auto; m.rito.calado = true; m.rito.cores = [Color("7a35ff"), Color("f0d6ff")]; m.rito.pincelada.connect(diz_); await m.rito.conduz("", plano, tr, func(_u: float) -> void: pass, 0.30); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); m.rito.calado = false; m.rito.cores = []; plano.queue_free()
	c.quebra(3); Sound.toca("racha_mascara"); cam.treme(0.3); await espera(0.45); c.parte(); fx.respingo(r, Vector3(0, 0.3, 1), 4.6, 30, InkFx.SOMBRA, 0.09, 0.9); fx.clarao(r + Vector3(0, 0, 0.3), 1.8, 0.5, 0.9, 1.0); Sound.toca("escorre", -3.0); c.toca("cai", 0.1); j.corpo.base("loco", 0.3); await espera(0.8); c.toca(p.get("fica", "ajoelhada"), 0.4)
	var alvo := c.global_position + Vector3(0.35 * l, 0.85, 0); cam.cena(alvo + Vector3(0.1 * l, 0.45, 4.2), alvo, 1.2, 36.0); await espera(1.0); hud.voz.limpa(); await falas(p.get("cai", [])); hud.cala()
