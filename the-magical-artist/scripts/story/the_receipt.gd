extends StoryScene
## O recibo (capítulo 24): um papel pequeno com um fio roxo, lido de perto. passo: {quem: de quem era, x, linhas: [texto do papel...], assina, antes, le: falas com o papel na tela, briga: [[câmera, falas]...], fio: falas}
static func papel(linhas: Array, assina: String) -> Node3D:
	var no := Node3D.new(); var f := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.30, 1.66)); no.add_child(f); var y := 0.60
	for t: String in linhas: no.add_child(_letra(t, 37, Color("2a2450"), Vector3(0, y - 0.075 * t.count("\n"), 0.02))); y -= 0.15 * (1 + t.count("\n")) + 0.06
	no.add_child(_letra(assina, 72, Color("5a2aa8"), Vector3(0.05, -0.50, 0.02))); return no
static func _letra(t: String, tam: int, cor: Color, p: Vector3) -> Label3D:
	var r := Label3D.new(); r.font = UiKit.fonte("titulo"); r.text = Cast.texto(t); r.font_size = tam; r.pixel_size = 0.0030; r.outline_size = 0; r.modulate = cor; r.position = p; r.shaded = false; r.render_priority = 3; return r
## Um fio roxo, mole, em volta do papel ou solto no ar.
static func fio() -> MeshInstance3D:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); for i in 41: var u := i / 40.0; var c := Vector3(lerpf(-0.9, 0.9, u), 0.10 * sin(u * 9.0) + 0.05 * sin(u * 23.0), 0.03 * cos(u * 12.0)); st.add_vertex(c + Vector3(0, 0.011, 0)); st.add_vertex(c - Vector3(0, 0.011, 0))
	var mi := MeshInstance3D.new(); mi.mesh = st.commit(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color(0.62, 0.20, 1.0); mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return mi

func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var x: float = p.x; hud.cala(); Sound.musica("", 1.0); await j.vai_para(Vector3(x, 0, 0.5), 3.0); j.vira(Vector3(v.global_position.x, 0, j.global_position.z + 1.0)); v.olha(j.global_position); cam.cena(Vector3(x - 1.0, chao(x) + 1.9, 6.4), Vector3(x - 1.0, chao(x) + 0.85, -0.5), 1.0, 42.0); await falas(p.antes); hud.cala()
	j.corpo.base("pegar", 0.2); await espera(0.5); var o := Vector3(x + 0.1, chao(x) + 2.55, 1.6); var no := papel(p.linhas, p.assina); Game.nivel.add_child(no); no.global_position = o; no.rotation = Vector3(-0.06, 0.10, -0.03); var ln := fio(); no.add_child(ln); ln.position = Vector3(0, -0.28, 0.05); ln.rotation.z = 0.12; no.scale = Vector3.ONE * 0.1; no.create_tween().tween_property(no, "scale", Vector3.ONE * 0.85, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("papel"); cam.cena(o + Vector3(0.05, -0.80, 5.2), o + Vector3(0.05, -0.80, 0), 0.8, 38.0); await espera(1.0); await falas(p.le); hud.cala(); no.create_tween().tween_property(no, "scale", Vector3.ONE * 0.05, 0.35); await espera(0.35); no.visible = false; Sound.musica("triste", 1.6)
	for b: Array in p.briga:
		var c: Array = b[0]; cam.cena(Vector3(x + c[0], chao(x) + c[1], c[2]), Vector3(x + c[3], chao(x) + c[4], c[5]), c[6], c[7]); await espera(0.3); await falas(b[1])
	hud.cala()
	# o fio desata sozinho e vai contra o vento
	ln.reparent(Game.nivel, false); ln.global_position = Vector3(x + 0.6, chao(x) + 0.9, 0.9); ln.scale = Vector3.ONE * 0.9; Sound.toca("fio", -3.0, 0.7); var de := ln.global_position; var ate := Vector3(x + 7.0, chao(x + 7.0) + 0.5, -0.6); cam.cena(Vector3(x + 2.0, chao(x) + 1.5, 6.2), Vector3(x + 2.3, chao(x) + 0.65, 0), 0.9, 42.0)
	var t := 0.0
	while t < 1.0:
		await m.get_tree().process_frame; var dt := m.get_process_delta_time(); t += dt / (0.9 if Game.auto else 2.6); ln.global_position = de.lerp(ate, t * t) + Vector3(0, -0.6 * sin(t * PI * 0.5) * (1.0 - t) + 0.10 * sin(t * 22.0), 0); ln.rotation = Vector3(0, 0, 0.25 * sin(t * 14.0))
		if randf() < 0.5: fx.respingo(Vector3(ate.x - randf() * 7.0, chao(x) + randf() * 2.5, 1.0), Vector3(-1, 0, 0), 5.0, 1, [Color("ffffff"), Color("e4effa")], 0.07, 0.7, 0.1)
	await falas(p.fio); hud.cala(); ln.queue_free(); no.queue_free()
