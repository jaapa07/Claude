extends StoryScene
## Uma palavra no meio da luta (capítulo 26): a câmera chega nos dois, eles se falam e a luta segue. passo: {falas}
func _cena(p: Dictionary) -> void:
	if StillTime.agora: StillTime.agora.acaba()
	var e := m.chefe_e; hud.cala(); var s := signf(j.global_position.x - e.global_position.x); if s == 0.0: s = -1.0
	e.segura = true; await j.vai_para(Vector3(clampf(e.global_position.x + s * 3.0, e.arena.x + 1.0, e.arena.y - 1.0), 0, 0.4), 4.5); j.vira(e.global_position); s = signf(j.global_position.x - e.global_position.x); Game.invocacoes.visible = false; var k := 0
	for v: Villager in m.gente.values(): if v.visible: v._para(); v.poe(Vector3(j.global_position.x + s * (1.5 + 0.95 * k), chao(j.global_position.x), -0.9 - 0.4 * (k % 2)), -s); k += 1
	var a := e.global_position + Vector3(s * 1.6, 0, 0); a.y = chao(a.x); cam.cena(a + Vector3(0, 1.9, 6.4), a + Vector3(0, 1.15, -0.4), 0.9, 40.0); await espera(0.7); await falas(p.falas); hud.cala()
	Game.invocacoes.visible = true; if is_instance_valid(e): e.segura = false
