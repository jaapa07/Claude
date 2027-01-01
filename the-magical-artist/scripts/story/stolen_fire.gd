extends StoryScene
## Uma fogueira perde o laranja às costas dele (capítulo 19): ele anda, alguém passa, o fogo continua queimando, cinza. passo: {fogo, x, antes, meio, depois}
func _cena(p: Dictionary) -> void:
	var f: Bonfire = Game.nivel.lampadas[p.fogo]; var o := f.global_position; var x: float = p.x; await j.vai_para(Vector3(x, chao(x), 0.3), 2.4); cam.cena(Vector3(x - 1.2, o.y + 1.8, 7.4), Vector3(x - 1.4, o.y + 1.2, -0.8), 1.0, 42.0); await falas(p.antes); hud.cala()
	j.vira(o + Vector3(6, 0, 0)); Sound.toca("sopro", -4.0, 1.5); var l := fx; var longe := o + Vector3(7.0, 3.4, -5.0); f.rouba(1.5); for k in 14: l.flui(f.foco() + Vector3(randf_range(-0.2, 0.2), randf_range(-0.2, 0.5), 0), func() -> Vector3: return longe, 1, 1.1, "tinta", 0.16, 1.2); l.respingo(f.foco(), Vector3(1, 0.8, -0.3), 3.6, 3, [Color("ff8a2a"), Color("ffc24a")], 0.09, 0.9); await espera(0.08)
	hud.voz.ja(p.meio[0][0], p.meio[0][1]); j.vira(o); cam.cena(o + Vector3(1.0, 1.5, 5.4), o + Vector3(0.1, 0.9, 0), 0.8, 38.0); await espera(1.5); await falas(p.depois); hud.cala(); f.apagou_a_cor()
