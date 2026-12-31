extends StoryScene
## A entrada de um chefe: a tinta escorre do chão, a fera se ergue (a onça de perfil, para a silhueta se ler) e os dois se encaram.

func _cena(p: Dictionary) -> void:
	var e := m.chefe_e; e.segura = true; hud.cala(); Sound.musica("", 0.8); var a := e.global_position; var l := signf(j.global_position.x - a.x); e.lado = l; var fera := e is JaguarBoss; e.yaw = deg_to_rad(84.0 if fera else 48.0) * l; e.rotation.y = e.yaw; j.vira(a); j.corpo.olhar = a + Vector3(0, e.alto * 0.6, 0)
	cam.cena(Vector3(a.x + l * (1.5 if fera else 4.6), a.y + (0.75 if fera else 0.9 + e.alto * 0.16), (4.9 if fera else 5.4 + e.alto)), a + Vector3(l * 0.5, 0.35 + e.alto * 0.5, 0), 1.2, 40.0); await espera(1.6)
	if e is JaguarBoss: (e as JaguarBoss).corpo.toca("ruge", 0.12, 0.9, true); Sound.toca("ruge")
	elif e is GolemBoss: (e as GolemBoss).toca("desperta", 0.1); Sound.toca("golem")
	elif e is BigBoss: (e as BigBoss).toca(e.d.get("entrada", "sai" if e.ap.has_animation("sai") else "parado"), 0.05); Sound.toca(e.d.get("voz", "rosna"), 0.0, 0.7)
	e.param("energia", 2.6); await espera(0.45); cam.treme(0.9); fx.onda(a, 7.0, Color("b04bff"), 1.0, 0.18); await espera(1.1); e.param("energia", 1.0)
	if e is JaguarBoss: (e as JaguarBoss).corpo.toca("parada", 0.3)
	elif e is BigBoss: (e as BigBoss).toca("parado", 0.4)
	else: (e as GolemBoss).toca("parado", 0.3)
	var h := j.global_position; var x0 := h.x + l * 1.1; var x1 := a.x - l * (e.raio * 1.5 + 0.8)                  # os dois inteiros no quadro, com folga para o corpo dela
	var vao := clampf(absf(x0 - x1), 8.0, 16.0); var meio := (x0 + x1) / 2.0; cam.cena(Vector3(meio + l * 1.0, h.y + 1.7, vao * 0.64), Vector3(meio, h.y + 0.60 + e.alto * 0.18, 0), 1.4, 42.0); await espera(0.7); await falas(p.entrada); hud.cala(); e.muda("espera"); e.segura = false
