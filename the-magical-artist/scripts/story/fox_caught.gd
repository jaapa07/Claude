extends StoryScene
## O nono disfarce (capítulo 20): a fogueira que não esquenta vira {freya}, em cacos e sem conseguir fugir. passo: {quem, fogo, antes: falas, fala: falas, cor: até onde a cor do mundo volta}
func _cena(p: Dictionary) -> void:
	var f: Bonfire = Game.nivel.lampadas[p.fogo]; var o := f.global_position; var pe := Vector3(o.x, o.y, o.z + 0.4); f.ja("apagada"); Sound.musica("", 1.0); var l := signf(j.global_position.x - o.x); if l == 0.0: l = -1.0
	for k in 5: fx.respingo(pe + Vector3(0, 0.3 + 0.35 * k, 0.1), Vector3.UP, 3.4, 12, [Color("ffffff"), Color("cfe0f4"), Color("ff9a3a")], 0.14, 1.0)
	var v: Villager = m._poe_gente({"quem": p.quem, "x": pe.x, "z": pe.z, "lado": l}); v.visible = true; v.poe_estado(1); v.poe(pe, l); v.gesto("medo", 99.0); Game.poe_rosto(p.quem, 1); j.vira(o)
	if p.has("cor"): m.pinta_mundo(p.cor, 2.6)
	cam.cena(pe + Vector3(1.1 * l, 1.7, 5.6), pe + Vector3(0.5 * l, 1.15, 0), 0.9, 40.0); await espera(1.0); await falas(p.antes); hud.cala(); Sound.musica("triste", 2.0); v.gesto("aquece", 99.0)
	await j.vai_para(Vector3(pe.x + 1.7 * l, chao(pe.x + 1.7 * l), pe.z + 0.5), 1.5); j.vira(pe); cam.cena(pe + Vector3(0.75 * l, 1.55, 3.9), pe + Vector3(0.6 * l, 1.15, 0), 1.4, 36.0); await falas(p.fala); hud.cala(); v._para()
