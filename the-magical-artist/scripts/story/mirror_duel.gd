extends StoryScene
## O Reflexo entra no salão dele (capítulo 25): os passos se ouvem aqui, a figura só se vê no vidro. passo: {x: onde ele para, falas, fim: falas}
func _cena(p: Dictionary) -> void:
	hud.cala(); var x: float = p.x; var y := chao(x); var hx := x - 4.6; m.alvo_x = INF; await hud.pincel.cobre(0.35); j.aparece(Vector3(hx, y + 0.05, 0.3), 1.0); var k := 0
	for v: Villager in m.gente.values(): var gx: float = hx - 1.3 - 1.05 * k; v.segue(0.0); v.poe(Vector3(gx, y, [-0.8, -0.4, -1.0, -0.6][k % 4]), 1.0); k += 1
	cam.cena(Vector3(hx + 2.1, y + 2.4, 8.6), Vector3(hx + 2.1, y + 1.1, -2.2), 0.1, 46.0); await hud.pincel.lava(0.4); Sound.musica("", 1.0); var b := MirrorBoss.ator_em(Game.nivel, Vector3(x + 7.0, y, -1.0), -1.0); b.toca("anda", 0.1, 0.9); b.vel = Vector3(-1.9, 0, 0); var passo := 0.0; var t := 0.0; var n := 0
	while b.global_position.x > x:
		await m.get_tree().process_frame; var dt := m.get_process_delta_time(); passo -= dt; t += dt
		if passo <= 0.0: passo = 0.55; Sound.toca("passo_golem", -6.0, 1.5); fx.onda(Vector3(b.global_position.x, y + 0.05, -0.3), 0.7, Color("dff3ff"), 0.6, 0.10); fx.respingo(Vector3(b.global_position.x, y + 0.05, -0.3), Vector3.UP, 1.2, 5, MirrorBoss.GELO, 0.08, 0.5)
		if n < p.falas.size() and t > 0.9 + 1.9 * n: hud.voz.ja(p.falas[n][0], p.falas[n][1]); n += 1
	b.vel = Vector3.ZERO; b.toca("crava", 0.2, 1.0); await espera(0.75); Sound.toca("pancada", 0.0, 1.2); cam.treme(0.7); fx.onda(Vector3(x, y + 0.05, 0.0), 2.6, Color("bfe6ff"), 0.7, 0.16); await espera(0.7); hud.voz.limpa(); await falas(p.fim); hud.cala(); b.queue_free()
