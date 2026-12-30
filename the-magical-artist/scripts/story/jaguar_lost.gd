extends StoryScene
## O branco deu a volta: a Onça joga os dois para fora do caminho dele e fica. Depois disso só há cor em volta do Sakray (capítulo 6).

func _cena(p: Dictionary) -> void:
	var o := (Game.nivel as WorldLevel).pista.montaria; var x := j.global_position.x; var c: Villager = m.gente[p.quem]; hud.cala(); o.visible = true; o.poe_some(0.0); o.anda(0.0)
	if absf(o.global_position.x - x) > 5.0: o.global_position = Vector3(x - 0.9, chao(x - 0.9), -0.9)
	o.lado = 1.0; o.yaw = o.olha_y; j.vira(Vector3(x + 8.0, 0, 0)); Sound.musica("", 0.6); cam.cena(Vector3(x + 0.8, chao(x) + 2.0, 8.4), Vector3(x + 1.6, chao(x) + 1.0, -0.8), 1.0, 40.0); await espera(0.3); Sound.toca("sombra", 0.0, 0.6); Sound.toca("vento", -2.0, 0.55); cam.treme(0.5)
	await falas(p.falas.antes); hud.cala(); o.gesto("ruge", 1.3); Sound.toca("ruge", 0.0, 0.9); cam.treme(0.4); await espera(0.75); o.gesto("salto", 1.2); Sound.toca("bote", -2.0, 0.7); await espera(0.22)
	await hud.pincel.cobre(0.18); Sound.toca("pancada", -3.0, 0.7); m._poe_cor(-100.0); m.frente = -100.0; c.segue(0.0); c.poe(Vector3(p.longe, chao(p.longe), 0.4), -1.0); o.lado = -1.0; o.yaw = -o.olha_y; o.global_position = Vector3(x - 2.6, chao(x - 2.6), -0.3); o.gesto("parada"); j.corpo.base("ajoelhado", 0.0)
	j.vira(o.global_position); cam.cena(Vector3(x - 1.2, chao(x) + 1.5, 6.0), Vector3(x - 1.4, chao(x) + 0.9, -0.3), 0.0, 36.0); await espera(0.3); hud.pincel.lava(0.45); Sound.musica("triste", 1.6); await espera(0.5); o.gesto("ruge", 0.8); Sound.toca("ruge", -4.0, 0.8)
	anima(o.poe_some, 0.0, 1.0, 2.0); fx.respingo(o.centro(), Vector3(-1, 0.6, 0), 3.0, 26, InkFx.AZUL, 0.10, 1.4); await espera(2.0); Sound.toca("estoura", -10.0, 0.7); o.visible = false; await falas(p.falas.depois); hud.cala(); j.corpo.base("levantar", 0.2); await espera(0.7); j.corpo.base("loco", 0.3)
	Game.invocacoes.descanso.comeca("onca", 300.0); Game.mudou.emit()
