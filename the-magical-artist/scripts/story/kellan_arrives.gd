extends StoryScene
## O copista chega no meio da luta: uma folha de papel corta o ar, a sombra dele se abre e a água cai. passo: {x, vem, antes, sombra, fim}
func _cena(p: Dictionary) -> void:
	var ox := j.global_position.x; var o := Vector3(ox, chao(ox), j.global_position.z)              # onde a luta acabou: ele não anda, quem chega é o outro
	j.vira(o + Vector3(3, 0, 0)); cam.cena(o + Vector3(-0.6, 2.0, 7.4), o + Vector3(0.6, 1.2, 0), 1.0, 42.0); await espera(0.8); await falas(p.get("antes", [])); hud.cala()
	var v: Villager = m.gente["kellan"]; v.poe(Vector3(p.vem, chao(p.vem), -0.3), -1.0); Sound.toca("vento", -2.0, 1.2); Sound.musica("exploracao", 1.4); v.vai(o.x + 1.7); cam.cena(Vector3(o.x + 2.8, o.y + 1.7, 6.6), Vector3(o.x + 3.4, o.y + 1.1, -0.3), 0.8, 40.0)
	for k in 8: var n := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.24, 0.36)); Game.nivel.add_child(n); n.global_position = Vector3(p.vem - 0.4 * k, o.y + 0.8 + 0.3 * k, 0.6); var tw := n.create_tween().set_parallel(); tw.tween_property(n, "global_position", o + Vector3(-2.0 - 0.5 * k, 2.6 + 0.2 * k, 0.4), 1.3 + 0.08 * k).set_trans(Tween.TRANS_SINE); tw.tween_property(n, "rotation:z", 9.0, 1.4); tw.chain().tween_callback(n.queue_free)
	Sound.toca("papel", -2.0); await espera(1.2); var n0 := 0
	if absf(v.global_position.x - o.x) > 5.0: v.global_position.x = o.x + 5.0 * signf(v.global_position.x - o.x)                       # o corte da câmera esconde o resto da caminhada
	while absf(v.global_position.x - o.x - 1.7) > 0.5 and n0 < 260: await m.get_tree().process_frame; n0 += 1
	var c := (o + Vector3(1.7, 0, 0)); var s: Dictionary = Game.nivel.deserto.poe_sombra(o.x - 1.6, o.x + 3.0, -2.0, 1.8, 0.0) if Game.nivel.deserto else {}
	if not s.is_empty(): anima(func(k: float) -> void: Game.nivel.deserto.cresce(s, k), 0.05, 1.0, 0.7)
	Sound.toca("toldo"); await espera(0.7); m.conversa(v.centro(), j.centro(), 1.0, 3.6, 0.3); await falas(p.get("sombra", [])); hud.cala()
	Sound.toca("molha", -2.0, 1.2); fx.respingo(j.centro() + Vector3(0, 1.0, 0.2), Vector3.DOWN, 2.0, 22, [Color("dff6ff"), Color("8fd6ff")], 0.09, 0.8); j.cura(999.0); j.tinta.soma(999.0); Sound.toca("cheio"); await espera(0.8); v._olha = null; await falas(p.get("fim", [])); hud.cala()
