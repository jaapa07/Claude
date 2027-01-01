extends StoryScene
## Sete anos antes (capítulo 24): o recado dele desenha a cena em volta. Uma banca, um vendedor de papel e um senhor educado sem rosto. Quem marca a casa no mapa é a mão do jogador.
## passo: {x, antes, chega, pede, marca: falas antes do traço, paga, vai, fim}
func _cena(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); hud.cala(); await falas(p.antes); hud.cala(); await hud.pincel.cobre(0.4)
	j.aparece(Vector3(x - 7.4, chao(x - 7.4) + 0.05, 0.9), 1.0); m.pinta_mundo(-200.0, 0.05); var h: float = m.mundo.hora; m.mundo.noite(0.0); Sound.musica("", 0.6); var coisas: Array = []
	for q: Array in [["banca", -0.3, -1.5, -4.0, 1.12], ["poste", -3.2, -2.6, 0.0, 1.1], ["caixote", 1.9, -1.9, 12.0, 1.0]]: var mi := MeshInstance3D.new(); mi.mesh = WorldKit.malha(q[0]); mi.set_surface_override_material(0, WorldKit.nevado(q[0])); Game.nivel.add_child(mi); mi.position = Vector3(x + q[1], y, q[2]); mi.rotation.y = deg_to_rad(q[3]); mi.scale = Vector3.ONE * float(q[4]); coisas.append(mi)
	var l := DrawnFriend.new("mapeiro"); Game.nivel.add_child(l); l.poe(Vector3(x - 1.5, y, -0.2), 1.0); l.surge(8.0); coisas.append(l); var s := ShadePerson.new("adulto"); Game.nivel.add_child(s); s.global_position = Vector3(x + 7.0, chao(x + 7.0), -0.3); s.rotation.y = -PI / 2; _chapeu(s); coisas.append(s)
	cam.cena(Vector3(x + 0.4, y + 2.1, 8.2), Vector3(x + 0.4, y + 1.0, -0.8), 0.05, 42.0); await espera(0.15); await hud.pincel.lava(0.6); Sound.musica("noite", 1.5); hud.lugar(p.legenda[0], p.legenda[1]); l.gesto("vende", 4.0); await espera(1.2); await falas(p.chega); hud.cala()
	s.vai_para(Vector3(x + 1.5, chao(x + 1.5), -0.1), 1.5); for k in 4: await espera(0.55); Sound.toca("passo_golem", -18.0, 1.6)
	l.olha(s.global_position); await espera(0.9); await falas(p.pede); hud.cala()
	# o mapa aberto na tela: um X em cima de uma casa pequena
	var o := Vector3(x + 0.1, y + 1.7, 2.3); var mapa := quadro(load("res://assets/story/mapa.webp"), Vector2(2.6, 1.48)); Game.nivel.add_child(mapa); mapa.global_position = o; mapa.scale = Vector3.ONE * 0.2; mapa.create_tween().tween_property(mapa, "scale", Vector3.ONE, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("papel"); cam.cena(o + Vector3(-0.35, -0.24, 3.3), o + Vector3(-0.35, -0.24, 0), 0.8, 38.0); await espera(0.9); await falas(p.marca); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(-0.90, 0.0, 0.05); var t: Array = []; var c := PackedVector2Array()
	for i in 33: var g := PI * 0.5 + TAU * i / 32.0; c.append(Vector2(cos(g) * 0.36, sin(g) * 0.34))
	t.append(c); m.rito.sozinho = Game.auto; m.rito.calado = true; await m.rito.conduz("", plano, t, func(_u: float) -> void: pass, 0.45, true); m.rito.calado = false; Sound.toca("carimbo", -4.0); await espera(0.5); await falas(p.paga); hud.cala(); m.rito.guarda(); plano.queue_free(); mapa.queue_free()
	cam.cena(Vector3(x + 1.0, y + 1.9, 6.6), Vector3(x + 1.0, y + 0.95, -0.4), 1.0, 40.0); l.gesto("comemora", 1.6); await espera(0.9); await falas(p.vai); hud.cala(); s.vai_para(Vector3(x + 8.0, chao(x + 8.0), -0.6), 1.6); await espera(1.6); l.gesto("ouve"); await espera(1.0); l._param("nanquim", Color("4a2a80")); await hud.pincel.cobre(0.5)
	for q: Node in coisas: q.queue_free()
	m.pinta_mundo(600.0, 0.05); m.mundo.noite(h); var v: float = p.volta; y = chao(v); j.aparece(Vector3(v, y + 0.05, 0.3), 1.0); j.vira(Vector3(v - 0.8, 0, 1.6)); cam.cena(Vector3(v - 0.7, y + 1.8, 5.4), Vector3(v - 0.7, y + 0.8, -0.5), 0.05, 40.0); await espera(0.1); await hud.pincel.lava(0.6); Sound.musica("triste", 1.6); await falas(p.fim); hud.cala()

## Cartola baixa e gola alta: é tudo o que ele lembra do rosto de alguém.
func _chapeu(s: ShadePerson) -> void:
	var b := BoneAttachment3D.new(); b.bone_name = "rosto"; s.modelo.skel.add_child(b); var mt := StandardMaterial3D.new(); mt.albedo_color = Color("17132c"); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	for q: Array in [[0.24, 0.24, 0.03, 0.10], [0.15, 0.135, 0.22, 0.21]]: var c := CylinderMesh.new(); c.bottom_radius = q[0]; c.top_radius = q[1]; c.height = q[2]; c.radial_segments = 18; var mi := MeshInstance3D.new(); mi.mesh = c; mi.material_override = mt; mi.position = Vector3(0, q[3], -0.03); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; b.add_child(mi)
