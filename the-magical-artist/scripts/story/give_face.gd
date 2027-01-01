extends StoryScene
## O último golpe é um desenho: ele dá um rosto à Fera, e o rosto que ela guardava sai (capítulo 22). passo: {x, antes, desenha, abriu, pede: falas, quem: a dona do rosto}
func _cena(p: Dictionary) -> void:
	var x: float = m.chefe_e.global_position.x if is_instance_valid(m.chefe_e) else float(p.x); x = clampf(x, float(p.x) - 6.0, float(p.x) + 6.0); var f := Game.nivel.papel; if is_instance_valid(m.chefe_e): Game.combate.tira(m.chefe_e); m.chefe_e.queue_free(); m.chefe_e = null
	hud.cala(); var e := BeastBoss.atriz(Game.nivel, Vector3(x, chao(x), -0.9), -1.0); e.toca("caido", 0.0); e.param("energia", 0.4); var jx := x - 3.0; if j.global_position.x > jx or j.global_position.x < jx - 4.0: j.aparece(Vector3(jx - 1.4, chao(jx) + 0.05, 0.5), 1.0)
	f.refaz(jx - 3.0, x + 4.0); var v: Villager = m.gente[p.quem]; v.segue(0.0); v.poe(Vector3(jx - 3.2, chao(jx - 3.2), -0.9), 1.0); var k := 0.0
	for q: String in m.gente:
		if q == p.quem: continue
		var o: Villager = m.gente[q]; var ox: float = jx - [1.9, 4.5, 5.6][int(k)]; o.segue(0.0); o.poe(Vector3(ox, chao(ox), -0.5 - 0.3 * k), 1.0); k += 1.0
	cam.cena(Vector3(x - 2.3, chao(x) + 2.1, 8.8), Vector3(x - 2.1, chao(x) + 0.75, -0.4), 1.0, 42.0); await j.vai_para(Vector3(jx, chao(jx), 0.3), 1.8); j.vira(e.global_position); await falas(p.antes); hud.cala()
	e.toca("parado", 0.9); e.yaw = deg_to_rad(-34.0); await espera(1.4); e.toca("hesita", 0.6); await espera(0.7); e.ap.pause(); await m.get_tree().process_frame; await m.get_tree().process_frame
	var cab := e.osso("head"); var fr := Vector3(sin(e.rotation.y), 0, cos(e.rotation.y)); var foco := cab + fr * 0.55 + Vector3(0, 0.18, 0); cam.cena(foco + fr * 3.9 + Vector3(0, 0.05, 0), foco + Vector3(0, -0.34, 0), 1.2, 36.0); await espera(1.3); await falas(p.desenha); hud.cala()
	var base := Basis.looking_at(-fr); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_transform = Transform3D(base, foco + fr * 0.45); var l: Array = []
	for s: float in [-1.0, 1.0]:
		var a := PackedVector2Array(); for i in 21: var g := PI * (1.0 - i / 20.0); a.append(Vector2(s * 0.22 + 0.04 + 0.12 * cos(g), 0.12 + 0.13 * sin(g)))
		l.append(a)
	var b := PackedVector2Array(); for i in 33: var u := lerpf(-1.0, 1.0, i / 32.0); b.append(Vector2(0.03 + 0.18 * u, -0.17 - 0.08 * absf(sin(u * PI))))
	l.append(b); var leva := e.desenha_rosto(l, foco, base); Sound.musica("triste", 1.4); m.rito.sozinho = Game.auto; m.rito.calado = true; await m.rito.conduz("", plano, l, leva, 0.55); leva.call(1.0); m.rito.calado = false; m.rito.guarda(); plano.queue_free(); await espera(0.9)
	e.ap.play(); await falas(p.abriu); hud.cala(); e.yaw = deg_to_rad(-62.0); e.toca("parado", 0.8); m.conversa(v.centro() + Vector3(0.6, 0.5, 0), e.centro(), 1.4, 6.2, 0.3); await v_vai(v, jx - 0.9); v.olha(e.cabeca() if e.has_method("cabeca") else e.centro()); await falas(p.pede); hud.cala()
	e.toca("uiva", 0.4, 0.8); Sound.toca("uivo", -2.0, 1.15); await espera(1.0); var peito := e.osso("chest") + Vector3(-0.3, 0.1, 0.5); fx.clarao(peito, 3.4, 0.8, 1.2, 1.4); fx.onda(peito, 2.6, Color("ffd588"), 1.0, 0.1); Sound.toca("fio"); for i in 14: fx.flui(peito, func() -> Vector3: return v.cabeca(), 1, 1.1, "luz", 0.10, 0.9); await espera(0.07)
	await espera(0.5); e.toca("parado", 0.6); e.add_to_group("loba_mansa")

func v_vai(v: Villager, x: float) -> void:
	v.vai(x); var t := 0.0
	while absf(v.global_position.x - x) > 0.15 and t < 4.0: await m.get_tree().physics_frame; t += m.get_physics_process_delta_time()
