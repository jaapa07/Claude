extends StoryScene
## A tripulação sobe: passos que ninguém vê, xícaras que tilintam, trinta e uma luzes azuis subindo a escada. passo: {x, falas}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.0); var v: Villager = m.gente.get("sigrid"); if v: v.gesto("comemora", 2.0)
	cam.cena(o + Vector3(-1.0, 3.0, 12.0), o + Vector3(-1.0, 2.6, 0), 1.6, 46.0); await falas([p.falas[0]]); hud.cala(); Sound.musica("triste", 1.6)
	for k in 31:
		var a := o + Vector3(randf_range(-9.0, 9.0), 0.4, randf_range(-2.4, 0.6)); var b := Vector3(o.x + 15.0, o.y + 5.6, -2.0); var n := NightFlame.new(0.42, 0.7); n.cor(Color("1c49c8"), Color("bfeaff"), Color("4a96ff")); Game.nivel.add_child(n); n.global_position = a; n.forca = 0.0
		var tw := n.create_tween(); tw.tween_property(n, "forca", 1.0, 0.5); tw.tween_property(n, "global_position", a + Vector3(0, 1.2, 0), 0.9).set_trans(Tween.TRANS_SINE); tw.tween_property(n, "global_position", b, 2.2 + randf() * 0.9).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN); tw.parallel().tween_property(n, "forca", 0.0, 0.6).set_delay(2.2); tw.tween_callback(n.queue_free)
		if k % 4 == 0: Sound.toca("nota", -9.0, PaintGap.ESCALA[(k / 4) % PaintGap.ESCALA.size()]); await espera(0.18)
	await espera(1.6); await falas(p.falas.slice(1)); hud.cala(); await espera(1.4)
