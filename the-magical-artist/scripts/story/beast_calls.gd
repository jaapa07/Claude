extends StoryScene
## No meio da luta, a Fera uiva e ninguém ataca (capítulo 22). passo: {falas, luz: mostra o rosto guardado no peito dela}
func _cena(p: Dictionary) -> void:
	var e := m.chefe_e as BeastBoss; if e == null or not e.vivo(): return
	Game.combate.limpa_orbes(); e.segura = true; e.vel = Vector3.ZERO; e.modelo.position.y = 0.0; e.muda("hesita"); e.toca("uiva", 0.2); Sound.toca("uivo", 1.0, 0.72); j.vira(e.global_position); var c := e.global_position; var l := signf(j.global_position.x - c.x); cam.cena(c + Vector3(3.0 * l, 1.9, 8.2), c + Vector3(0.5 * l, 1.9, 0), 0.8, 44.0); fx.onda(c + Vector3(0, 0.1, 0.3), 9.0, Color("b88cff"), 1.2, 0.16); await espera(1.4)
	if p.get("luz", false): var o := e.osso("chest") + Vector3(0.2 * l, 0.0, 0.7); cam.cena(o + Vector3(0.8 * l, 0.3, 6.0), o + Vector3(0.2 * l, -0.1, 0), 0.9, 42.0); Sound.toca("fio", 0.0, 0.8); for i in 3: fx.clarao(o, 2.4, 0.7, 0.9, 1.1); fx.respingo(o, Vector3.UP, 1.6, 8, [Color("ffd588"), Color("fff6dc")], 0.07, 1.2); await espera(0.4)
	await falas(p.falas); hud.cala(); e.toca("parado", 0.4); e.segura = false; e._hes = 0.6; e.t = 0.0
