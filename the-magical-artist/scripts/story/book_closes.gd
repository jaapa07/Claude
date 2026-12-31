extends StoryScene
## O fim da tarde lembrada: a cor vai embora do ateliê, a luz sobe e vira folha. passo: {falas}
func _cena(p: Dictionary) -> void:
	var o := j.global_position; j.vira(o + Vector3(1, 0, 1)); cam.cena(o + Vector3(-1.2, 2.2, 8.4), o + Vector3(1.2, 1.4, -1.0), 2.4, 44.0); Sound.musica("triste", 2.0); await falas(p.falas); hud.cala()
	for k in 20: fx.flui(o + Vector3(randf_range(-6, 6), randf_range(0.1, 3.0), randf_range(-2, 1)), func() -> Vector3: return o + Vector3(1.0, 5.5, -1.0), 1, 1.0, "luz", 0.12, 1.5); if k % 5 == 0: Sound.toca("nota", -5.0, PaintGap.ESCALA[3 - k / 5]); await espera(0.08)
	Sound.toca("vira", 0.0, 0.7); await hud.pincel.cobre(0.9)
