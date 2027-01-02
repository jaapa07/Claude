extends StoryScene
## O cavaleiro vencido levanta a viseira (capítulo 25). Lá dentro não há cara: há um rosto guardado, aceso. passo: {x, quem, antes, abre, depois: falas}
func _cena(p: Dictionary) -> void:
	hud.cala(); var x := clampf(j.global_position.x + 2.2, float(p.x) - 7.0, float(p.x) + 7.0); if is_instance_valid(m.chefe_e): x = clampf(m.chefe_e.global_position.x, float(p.x) - 7.0, float(p.x) + 7.0)
	await hud.pincel.cobre(0.4); if is_instance_valid(m.chefe_e): Game.combate.tira(m.chefe_e); m.chefe_e.queue_free()
	m.chefe_e = null; var y := chao(x); var b := MirrorBoss.ator_em(Game.nivel, Vector3(x, y, -1.1), -1.0); b.la = false; Mirror.daqui().poe_modo(b); b._vira_ja(); b.toca("tonto", 0.0); if not b.ap.has_animation("tonto"): b.toca("quebra", 0.0)
	j.aparece(Vector3(x - 2.0, y + 0.05, 0.2), 1.0); var v: Villager = m.gente[p.quem]; var k := 0
	for o: Villager in m.gente.values(): var gx: float = x + [1.9, -3.1, -4.1, 2.9][k] if o != v else x - 3.0; o.segue(0.0); o.poe(Vector3(gx, y, [-0.7, -0.5, -0.9, -0.5][k]), 1.0 if gx < x else -1.0); if o != v: k += 1
	cam.cena(Vector3(x - 0.6, y + 2.2, 7.6), Vector3(x - 0.5, y + 0.85, -1.0), 0.1, 42.0); await hud.pincel.lava(0.4); Sound.musica("triste", 1.4); await espera(0.7); await falas(p.antes); hud.cala()
	var cab := b.osso("head") + Vector3(-0.1, 0.15, 0.35); cam.cena(cab + Vector3(-1.0, 0.2, 3.2), cab + Vector3(-0.25, -0.22, 0), 1.2, 36.0); await espera(1.0); Sound.toca("porta", -4.0, 1.5); Sound.toca("racha_mascara", -4.0, 1.3)
	if b.skel.find_bone("visor") < 0 and ResourceLoader.exists("res://assets/creatures/reflexo.glb"):
		for el: Node in b.skel.find_children("elmo", "MeshInstance3D", true, false): b.create_tween().tween_property(el, "position:y", 0.42, 0.8).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if b.ap.has_animation("visor"): b.toca("visor", 0.3)
	await espera(0.5); fx.clarao(cab + Vector3(0, 0, 0.3), 2.6, 1.2, 1.0, 1.4); Sound.toca("fio", 0.0, 1.2); for i in 10: fx.flui(cab, func() -> Vector3: return j.corpo.livro.centro(), 1, 0.9, "luz", 0.08, 0.7); await espera(0.07)
	await falas(p.abre); hud.cala(); cam.cena(Vector3(x - 0.6, y + 2.2, 7.6), Vector3(x - 0.5, y + 0.85, -1.0), 1.0, 42.0); b.toca("morre", 0.3); Sound.toca("escorre", -2.0, 1.2); await espera(1.5)
	for i in 5: fx.respingo(Vector3(x, y + 0.3 * i, -0.8), Vector3.UP, 2.6, 10, MirrorBoss.GELO, 0.12, 0.9)
	b.queue_free(); var el := WorldKit.peca("ep_visor"); el.set_surface_override_material(0, WorldKit.nevado("ep_visor")); Game.nivel.add_child(el); el.position = Vector3(x, y, -0.9); el.rotation = Vector3(-0.35, -0.5, 0.1); Mirror.daqui().reflete(el); await falas(p.get("depois", [])); hud.cala()
	v.vai(x - 0.9 if absf(j.global_position.x - x) > 1.5 else x + 1.0); await espera(1.0)
