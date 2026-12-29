extends StoryScene
## A entrada de um chefe: a tinta escorre do chão, a fera se ergue e os dois se encaram.

func _cena(p: Dictionary) -> void:
	var e := m.chefe_e; e.segura = true; hud.cala(); Sound.musica("", 0.8); var a := e.global_position; var l := signf(j.global_position.x - a.x); e.lado = l; e.yaw = deg_to_rad(48.0) * l; e.rotation.y = e.yaw; j.vira(a); j.corpo.olhar = a + Vector3(0, e.alto * 0.6, 0)
	cam.cena(Vector3(a.x + l * 4.6, a.y + 0.9 + e.alto * 0.16, 5.4 + e.alto), a + Vector3(l * 0.4, 0.35 + e.alto * 0.5, 0), 1.2, 40.0); await espera(1.6)
	if e is JaguarBoss: (e as JaguarBoss).corpo.toca("ruge", 0.12, 0.9, true); Sound.toca("ruge")
	elif e is GolemBoss: (e as GolemBoss).toca("desperta", 0.1); Sound.toca("golem")
	e.param("energia", 2.6); await espera(0.45); cam.treme(0.9); fx.onda(a, 7.0, Color("b04bff"), 1.0, 0.18); await espera(1.1); e.param("energia", 1.0)
	if e is JaguarBoss: (e as JaguarBoss).corpo.toca("parada", 0.3)
	else: (e as GolemBoss).toca("parado", 0.3)
	var h := j.global_position; cam.cena(h + Vector3(l * 2.5, 1.75, 3.7), Vector3(lerpf(h.x, a.x, 0.42), h.y + 1.25, -0.2), 1.4, 42.0); await espera(0.7); await falas(p.entrada); hud.cala(); e.muda("espera"); e.segura = false
