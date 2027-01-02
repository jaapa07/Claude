extends StoryScene
## O sinal do mundo 4 (fim do capítulo 27): a água está parada demais, e quem aparece nela não é ele. Só a forma e a voz: o Apagador segue sem rosto.
## passo: {x, antes: falas, reflexo: falas, sombra: falas, afunda: falas, segura: falas}
func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var x: float = p.x; var y := chao(x); var o := Vector3(x, y, -4.7); var mar: ShaderMaterial = t.lagos.porto.mat; var k := 0; var leif: Villager = m.gente.mapeiro; hud.cala(); Sound.musica("festa_longe", 2.0)
	for id: String in ["freya", "dylan", "sigrid", "bjorn"]: var v: Villager = m.gente[id]; v.segue(0.0); v.poe(Vector3(x + [-7.6, -8.6, -5.9, -9.8][k], y, [-1.4, -0.9, -1.8, -1.5][k]), 1.0); k += 1
	leif.segue(0.0); leif.poe(Vector3(x - 4.6, y, -1.5), 1.0); cam.cena(Vector3(x - 2.6, y + 2.6, 9.4), Vector3(x - 2.6, y + 0.7, -3.0), 1.4, 46.0); await j.vai_para(Vector3(x, y, -2.4), 2.4); await j.vai_para(o, 1.6); j.vira(o + Vector3(0, 0, -6)); await falas(p.antes); hud.cala()
	# ---- a água, de cima
	var q := StoryScene.quadro(UiKit.painel("sombra_parede"), Vector2(6.2, 4.5)); var mq: StandardMaterial3D = q.material_override; mq.albedo_color = Color(0, 0, 0, 0); mq.render_priority = 3; Game.nivel.add_child(q); q.rotation.x = -PI / 2; q.global_position = Vector3(x + 0.1, float(t.lagos.porto.y) + 0.10, o.z - 3.5)
	cam.cena(Vector3(x + 0.1, y + 4.7, 0.9), Vector3(x + 0.1, y - 1.5, -6.2), 2.2, 46.0); Sound.musica("", 2.2); await espera(2.0); q.create_tween().tween_property(mq, "albedo_color:a", 0.96, 2.6); Sound.toca("sombra", -4.0, 0.5); await espera(2.0); await falas(p.reflexo); hud.cala()
	var tb := q.create_tween().set_loops().set_trans(Tween.TRANS_SINE); tb.tween_property(q, "scale", Vector3(1.05, 1.06, 1), 1.9); tb.tween_property(q, "scale", Vector3(0.98, 0.99, 1), 1.9); await falas(p.sombra); hud.cala()
	# ---- o gelo vira tinta
	tb.kill(); Sound.toca("sombra", 2.0, 0.42); cam.treme(0.6); t.create_tween().tween_method(func(u: float) -> void: mar.set_shader_parameter("tinta", u), 0.0, 1.0, 2.2); q.create_tween().tween_property(q, "scale", Vector3(2.4, 2.4, 1), 2.2).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); var po := t.poca(x, o.z + 0.3, 2.3, 1.5); var mp: ShaderMaterial = po.material_override; mp.set_shader_parameter("tinta", 1.0); mp.set_shader_parameter("raso", 0.0); po.create_tween().tween_property(po, "cresce", 1.0, 2.4); await espera(1.5)
	cam.cena(Vector3(x - 0.5, y + 2.0, 2.6), Vector3(x - 0.5, y + 0.15, -4.6), 1.0, 46.0); j.set_physics_process(false); j.velocity = Vector3.ZERO; j.corpo.base("cair", 0.4); Game.nivel.noite(0.5); var desce := j.create_tween(); desce.tween_property(j, "global_position:y", y - 0.75, 3.0 * (0.4 if Game.auto else 1.0)).set_trans(Tween.TRANS_SINE); _borbulha(o, po)
	leif.corre(x - 1.1); await espera(0.7); await falas(p.afunda); hud.cala(); leif.poe(Vector3(x - 1.34, y - 0.03, o.z + 0.42), 1.0); leif._olha = null; _agarra(leif, po); j.corpo.rotation.y = -0.95; Sound.toca("pouso", 0.0, 0.8); cam.treme(0.3); k = 0
	cam.cena(Vector3(x - 0.6, y + 1.45, 1.3), Vector3(x - 0.6, y - 0.05, -4.6), 1.1, 42.0); for id: String in ["freya", "dylan", "sigrid", "bjorn"]: (m.gente[id] as Villager).corre(x + [-3.4, 2.4, -2.9, -4.4][k]); k += 1
	await espera(0.5); await falas(p.segura); hud.cala(); Sound.toca("sombra", 4.0, 0.36); cam.treme(0.9); po.create_tween().tween_property(po, "scale", Vector3(4.0, 1.0, 3.0), 0.9); j.create_tween().tween_property(j, "global_position:y", y - 2.6, 1.0).set_ease(Tween.EASE_IN); await espera(0.55); await hud.pincel.cobre(0.5); await espera(1.0)
	j.global_position = Vector3(x - 3.0, y + 0.05, 0.0); j.corpo.base("loco", 0.1); j.set_physics_process(true); q.queue_free(); mar.set_shader_parameter("tinta", 0.0); t.enxuga(0.1); Game.nivel.noite(0.0)

func _borbulha(o: Vector3, po: Node3D) -> void:
	while is_instance_valid(po) and m.is_inside_tree():
		await m.get_tree().create_timer(0.12, false).timeout; if not is_instance_valid(po): return
		fx.respingo(o + Vector3(randf_range(-1.6, 1.6), 0.1, randf_range(-0.4, 1.2)), Vector3.UP, 1.6, 3, [Color("120a26"), Color("2a1650")], 0.16, 0.8)

## Ajoelhado na beira, o braço esticado: as falas não mexem nele enquanto segura.
func _agarra(v: Villager, po: Node3D) -> void:
	v.process_mode = Node.PROCESS_MODE_DISABLED; v.rotation.y = deg_to_rad(68.0); v.ap.active = true; v.ap.play("aponta", 0.0); v.ap.seek(v.ap.current_animation_length * 0.5, true); v.ap.pause(); v.modelo.rotation.x = 0.46; v.modelo.position.y = -0.10; var t := 0.0
	while is_instance_valid(po) and m.is_inside_tree() and is_instance_valid(v) and po.visible: t += m.get_process_delta_time(); v.modelo.rotation.x = 0.46 + 0.03 * sin(t * 13.0); await m.get_tree().process_frame
	if is_instance_valid(v): v.process_mode = Node.PROCESS_MODE_INHERIT; v.modelo.rotation.x = 0.0; v.modelo.position.y = 0.0
