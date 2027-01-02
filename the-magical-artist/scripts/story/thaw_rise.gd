extends StoryScene
## A rua que virou balsa (capítulo 27, jogada): a água enche a comporta e leva todo mundo para cima, devagar, enquanto a luta acontece. De tempos em tempos um bloco cai do beiral.
## passo: {x, y: a altura de cima, lago, antes, luta, cada: segundos entre blocos, falas: [[quanto subiu de 0 a 1, quem, texto]...], chega}
func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; m.alvo_x = p.x
	while absf(j.global_position.x - float(p.x)) > 1.4 or not j.is_on_floor() or not j.livre(): await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
	m.alvo_x = INF; m.entra_cena(); var k := 0; for id: String in p.amigos: var v: Villager = m.gente[id]; v.segue(0.0); v.corre(float(p.x) + [-3.6, 2.4, 3.9, -4.7][k]); k += 1
	j.vira(Vector3(p.x + 2.0, 0, 1)); cam.cena(Vector3(p.x - 0.4, chao(p.x) + 3.4, 15.0), Vector3(p.x - 0.4, chao(p.x) + 1.2, 0), 1.0, 42.0); t.nivela(p.lago, float(t.lagos[p.lago].y) + 0.7, 2.2); Sound.toca("escorre", 2.0, 0.7); cam.treme(0.7); await espera(1.2); await falas(p.antes); hud.cala(); await m.sai_cena(0.6)
	var fim := [false]; _sobe(p, t, fim); await m._luta(p.luta); fim[0] = true; var l: Dictionary = t.lagos[p.lago]; m.entra_cena(); cam.cena(Vector3(p.x + 1.4, float(p.y) + 2.6, 14.4), Vector3(p.x + 1.4, float(p.y) + 0.9, 0), 1.6, 42.0); var falta := float(p.y) - 0.30 - float(l.y); await t.nivela(p.lago, float(p.y) - 0.30, clampf(falta * 0.9, 0.3, 3.2)); cam.treme(0.4); Sound.toca("pouso", 0.0, 0.7)
	await falas(p.chega); hud.cala()

func _sobe(p: Dictionary, t: Thaw, fim: Array) -> void:
	var l: Dictionary = t.lagos[p.lago]; var de: float = l.y; var ate: float = float(p.y) - 1.0; var cai := 4.0; var k := 0; var a: Array = p.luta.arena; var ditas := 0; var falam: Array = p.get("falas", [])
	while not fim[0] and m.is_inside_tree():
		await m.get_tree().physics_frame; if fim[0] or not m.is_inside_tree(): return
		if Game.menu or j.estado == PlayerController.VENCIDO: continue
		var dt := m.get_physics_process_delta_time(); if float(l.y) < ate: t._poe_nivel(p.lago, minf(float(l.y) + dt * 0.115, ate))
		var u := (float(l.y) - de) / maxf(ate - de, 0.1); if ditas < falam.size() and u > float(falam[ditas][0]): hud.voz.ja(falam[ditas][1], falam[ditas][2]); ditas += 1
		cai -= dt; if cai <= 0.0: cai = p.get("cada", 5.5); k += 1; var x := clampf(j.global_position.x + [0.0, 2.6, -2.4][k % 3], float(a[0]) + 1.0, float(a[1]) - 1.0); t.derruba(x, clampf(j.global_position.z, -1.0, 1.0), 1.35, 5.0)
