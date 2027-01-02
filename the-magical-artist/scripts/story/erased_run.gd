extends StoryScene
## Correr da Fera enquanto o chão acaba atrás (capítulo 22, jogada). O branco vem junto com ela; nos rasgos do caminho, desenhar o chão faz ela parar para olhar.
## Ninguém perde: se a folha some embaixo dele, ele volta ao chão da frente e ela recua um pouco. passo: {ate, vaos: [[de, ate]...], amigos: [[quem, x]...], falas: [[x, quem, texto]...], pinta: [quem, texto] na primeira vez que ela para, caiu: [quem, texto], fim: falas}
const LONGE := 7.5
func _cena(p: Dictionary) -> void:
	var f := Game.nivel.papel; f.so_frente = true; var ate: float = p.ate; for v: Array in p.vaos: f.some_ja(v[0], v[1])
	for g: Array in p.amigos: var v: Villager = m.gente[g[0]]; v.segue(0.0); v.corre(g[1])
	var x := j.global_position.x - LONGE; var e := BeastBoss.atriz(Game.nivel, Vector3(x - 2.0, chao(x), -0.8), 1.0); var ditas := {}; var olha := 0.0; var parou := false; var quedas := f.quedas; var passo := 0.0; var anda := ""; var guia := Node3D.new(); Game.nivel.add_child(guia); guia.global_position = j.global_position; cam.alvo = guia; cam.luta = {"dist": 15.4}; Sound.musica("cacada", 0.5); Sound.toca("uivo", -2.0, 0.75); var de: float = Game.nivel.dados.papel.trechos[1][0]
	while j.global_position.x < ate - 0.4 or not j.is_on_floor():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var px := j.global_position.x; m.alvo_x = ate; var vao := px - x; guia.global_position = j.global_position + Vector3(-1.4, 0, 0)
		if f.pintando:
			olha = 1.5; if not parou: parou = true; depois_do_traco(p.pinta)
		olha -= dt; var v := 0.0 if olha > 0.0 else clampf(5.4 + (vao - 6.0) * 1.5, 2.8, 9.0); if f.quedas != quedas: quedas = f.quedas; olha = 2.4; x = minf(x, px - 4.0); if not ditas.has("caiu"): ditas.caiu = true; hud.voz.ja(p.caiu[0], p.caiu[1])
		x = maxf(x + v * dt, px - 11.0) if olha <= 0.0 else x; var q := f.folha(x - 0.9); if q >= 0: f.apaga(q, 0.35)
		if px < de + 1.0: x = minf(x, de - 4.0)
		var ex := minf(x + 0.9, ate - 3.4); var quer := "hesita" if olha > 0.0 else "corre" if v > 4.0 else "anda"; if quer != anda: anda = quer; e.toca(quer, 0.2, 1.15 if quer == "corre" else 1.5 if quer == "anda" else 1.0)
		e.global_position.x = lerpf(e.global_position.x, ex, minf(dt * 7.0, 1.0)); e.yaw = deg_to_rad(84.0 if olha <= 0.0 else 58.0); m._poe_cor(10000.0 + x - 0.5)
		passo -= dt; if passo <= 0.0 and v > 0.0: passo = 0.34; Sound.toca("passo_golem", -9.0, 1.35); cam.treme(0.10); fx.respingo(e.global_position + Vector3(0.5, 0.1, 0.8), Vector3(-0.4, 1, 0), 3.2, 6, PaperFloor.PAPEIS, 0.14, 0.9, 0.8)
		for g: Array in p.falas: if px > float(g[0]) and not ditas.has(g[2]): ditas[g[2]] = true; hud.voz.ja(g[1], g[2])
	m.alvo_x = INF; f.so_frente = false; m.entra_cena(); cam.alvo = j; cam.luta = {}; guia.queue_free(); j.vira(e.global_position); Sound.musica("", 1.2); e.toca("hesita", 0.3); e.yaw = deg_to_rad(58.0); var b: float = ate - 2.6; e.global_position.x = b - 2.6; cam.cena(Vector3(ate - 0.2, chao(ate) + 2.2, 9.8), Vector3(ate - 0.7, chao(ate) + 0.85, -0.4), 1.0, 42.0); await espera(1.4); await falas(p.fim); hud.cala()
	e.yaw = deg_to_rad(-80.0); e.toca("anda", 0.4, 0.9); e.vel = Vector3(-2.2, 0, 0); m.pinta_mundo(400.0, 2.0); m.frente = 400.0; await espera(1.6); e.queue_free(); f.refaz()

## A fala espera o pincel sair do ar.
func depois_do_traco(t: Array) -> void:
	while Game.nivel.papel.pintando: await m.get_tree().process_frame
	hud.voz.ja(t[0], t[1])
