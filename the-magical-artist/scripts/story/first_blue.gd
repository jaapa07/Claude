extends StoryScene
## O Azul Primeiro: a primeira cor que o mundo teve, guardada no salão do castelo.

func _cena(p: Dictionary) -> void:
	hud.cala(); var o := m.sala.origem; var alvo := o + Vector3(9.6, 1.95, -3.6); var pedra := quadro(UiKit.painel("azul_primeiro"), Vector2(0.95, 0.95), 1.15); m.sala.add_child(pedra); pedra.position = alvo; var tw := m.create_tween().set_loops(); tw.tween_property(pedra, "position:y", alvo.y + 0.10, 1.4).set_trans(Tween.TRANS_SINE); tw.tween_property(pedra, "position:y", alvo.y - 0.05, 1.4).set_trans(Tween.TRANS_SINE); fx.clarao(alvo + Vector3(0, 0, 0.3), 3.0, 1.2, 0.7, 1.0)
	cam.cena(o + Vector3(7.2, 1.7, 4.4), o + Vector3(8.9, 1.5, -2.2), 1.8, 38.0); await j.vai_para(o + Vector3(8.1, 0, -1.0), 1.8); j.vira(alvo); j.corpo.olhar = alvo; await espera(0.6); await falas(p.antes); hud.cala(); j.corpo.base("comandar", 0.25); Sound.toca("portal", -4.0, 1.2)
	for i in 10: fx.flui(alvo, func() -> Vector3: return j.corpo.mao("R"), 2, 0.7, "luz" if i % 2 == 0 else "tinta", 0.10, 0.8); await espera(0.1)
	tw.kill(); m.create_tween().tween_property(pedra, "scale", Vector3.ONE * 0.02, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_IN); await espera(0.55); pedra.queue_free(); fx.clarao(j.centro(), 4.0, 0.8, 1.1, 1.3); fx.onda(j.global_position, 9.0, Color("4a90ff"), 1.4, 0.2); m._poe_cor(10000.0); if p.nome_dele not in Game.dados.artefatos: Game.dados.artefatos.append(p.nome_dele)
	j.corpo.base("loco", 0.4); await espera(0.7); await hud.conquista.artefato(p.nome_dele, p.texto, UiKit.painel("azul_primeiro"), Color("1746d8")); m.conversa(j.centro(), j.centro() + Vector3(0.6, 0.2, 0), 1.2, 3.6, 0.2, 0.8); j.olha_para = deg_to_rad(24.0); j.corpo.olhar = Vector3.INF; await falas(p.depois); hud.cala()
