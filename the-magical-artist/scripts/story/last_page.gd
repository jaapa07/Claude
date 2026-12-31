extends StoryScene
## O último Sedento larga a lança. As faixas se abrem em papel, e num deles o risco escorre: dá para ler o nome.
## passo: {x, z, antes, papel, lido (o papel de quem se lê), le, fim}

func _cena(p: Dictionary) -> void:
	var x: float = p.x; var o := Vector3(x, chao(x), p.get("z", -0.4)); Sound.musica("triste", 1.4); cam.cena(o + Vector3(-1.5, 1.5, 6.4), o + Vector3(-0.7, 1.0, 0), 1.2, 40.0); await j.vai_para(o + Vector3(-2.7, 0, 0.5), 3.0); j.vira(o)
	var e: InkEnemy = Game.combate.cria("sedento", o, {"espera_cena": true}); e.lado = -1.0
	while is_instance_valid(e) and e.estado == "nasce": await m.get_tree().process_frame
	e.call("derruba_chapeu", 1.0); e.muda("seca"); await espera(1.0); await falas(p.get("antes", [])); hud.cala(); e.muda("bebe"); await espera(0.5); e.set_process(false); (e.get("ap") as AnimationPlayer).speed_scale = 0.12
	# as tiras se soltam uma a uma e ficam no ar
	var tiras: Array[Node3D] = []
	for k in 6:
		var n := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.24, 0.92)); (n.material_override as StandardMaterial3D).no_depth_test = false; Game.nivel.add_child(n); n.global_position = e.centro(); var risco := quadro(UiKit.tx("risco.png"), Vector2(0.055, 0.88)); (risco.material_override as StandardMaterial3D).albedo_color = Color("191a4a"); n.add_child(risco); risco.position.z = 0.01; risco.rotation.z = 0.06 * (k - 3); tiras.append(n); var a := lerpf(-1.25, 1.25, k / 5.0); var para := o + Vector3(1.5 * a, 1.75 + 0.45 * cos(a * 1.3), 0.5)
		var tw := n.create_tween().set_parallel(); tw.tween_property(n, "global_position", para, 1.0).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT); tw.tween_property(n, "rotation:z", -0.16 * a, 1.0); n.scale = Vector3.ONE * 0.2; tw.tween_property(n, "scale", Vector3.ONE, 0.8); Sound.toca("papel", -5.0, 0.9 + 0.06 * k); await espera(0.16)
	await espera(0.6); await falas(p.get("papel", [])); hud.cala()
	var um: Node3D = tiras[1]; cam.cena(Vector3(o.x - 1.1, o.y + 1.75, 4.2), Vector3(o.x - 1.1, o.y + 1.55, 0), 1.1, 34.0); um.create_tween().tween_property(um, "global_position", Vector3(o.x - 1.1, o.y + 1.85, 1.1), 1.0).set_trans(Tween.TRANS_SINE); um.create_tween().tween_property(um, "scale", Vector3.ONE * 1.35, 1.0); await espera(1.1)
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = um.global_position + Vector3(0, 0, 0.05); var l := PackedVector2Array(); for i in 33: var u := i / 32.0; l.append(Vector2(0.03 * sin(u * 9.0), lerpf(0.52, -0.52, u)))
	var rs: StandardMaterial3D = (um.get_child(0) as MeshInstance3D).material_override; var nome := Label3D.new(); nome.text = "\n".join(Array(Cast.nome(p.lido).split(""))); nome.font = UiKit.fonte("titulo"); nome.font_size = 40; nome.pixel_size = 0.0031; nome.line_spacing = -16.0; nome.modulate = Color("16205c", 0.0); nome.outline_size = 0; nome.shaded = false; nome.no_depth_test = true; um.add_child(nome); nome.position.z = 0.02
	m.rito.sozinho = Game.auto; m.rito.calado = true; await m.rito.conduz("", plano, [l], func(u: float) -> void: rs.albedo_color.a = 1.0 - u; nome.modulate.a = u, 0.55); m.rito.guarda(); m.rito.calado = false; plano.queue_free(); j.corpo.base("loco", 0.3); nome.modulate.a = 1.0; Sound.toca("concha", -4.0, 0.8); fx.clarao(um.global_position, 1.8, 0.6, 0.7, 0.9); await espera(0.6)
	await falas(p.le); hud.cala(); cam.cena(o + Vector3(-0.6, 1.8, 6.6), o + Vector3(-0.4, 1.6, 0), 1.2, 42.0); (e.get("ap") as AnimationPlayer).speed_scale = 1.0; e.set_process(true); e.morre()
	for n in tiras: var tw := n.create_tween().set_parallel(); tw.tween_property(n, "global_position", n.global_position + Vector3(randf_range(2.0, 4.5), randf_range(2.6, 4.2), -2.0), 2.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN); tw.tween_property(n, "rotation:z", randf_range(-1.6, 1.6), 2.6); tw.chain().tween_callback(n.queue_free)
	Sound.toca("vento", -4.0, 1.1); await espera(1.6); await falas(p.get("fim", [])); hud.cala(); Sound.musica("deserto", 2.4)
