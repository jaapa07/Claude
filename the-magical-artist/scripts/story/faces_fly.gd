extends StoryScene
## As mil máscaras do último andar. modo "sobe": saem pela escada e giram no céu. "voa": o jogador pinta o vento e elas vão para a vila, rosto por rosto.
## passo: {modo, x, antes, tracos: [[quem, texto] por pincelada], depois}

func _cena(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); var b := Game.nivel.get_node_or_null("bando") as MaskSwarm; var so: bool = p.modo == "sobe"; if b == null: b = MaskSwarm.new(Vector3(x, y, 0)); Game.nivel.add_child(b); b.forca = 0.0 if so else 1.0
	if so:
		cam.cena(Vector3(x - 1.0, y + 1.6, 11.0), Vector3(x, y + 4.4, -4.0), 1.2, 48.0); Sound.toca("vulto", 0.0, 0.6); Sound.toca("sopro", 0.0, 0.7); b.create_tween().tween_property(b, "forca", 1.0, 2.6); for k in 6: Sound.toca("tampa", -8.0, randf_range(0.7, 1.4)); await espera(0.35)
		await falas(p.get("antes", [])); hud.cala(); return
	await j.vai_para(Vector3(x, y, 0.6), 3.0); await falas(p.get("antes", [])); hud.cala(); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = Vector3(x + 1.6, y + 1.9, 0.5); cam.cena(Vector3(x + 0.9, y + 1.8, 8.4), Vector3(x + 0.9, y + 2.0, 0), 1.0, 42.0); var tr: Array = []
	for k in 3:
		var a := PackedVector2Array(); for i in 41: var u := i / 40.0; a.append(Vector2(lerpf(1.7, -1.9, u), 0.75 - 0.62 * k + 0.26 * sin(u * PI * 1.5 + k * 0.7)))
		tr.append(a)
	var diz_ := func(i: int) -> void:
		Sound.toca("sopro", -3.0 + i, 0.8 + 0.1 * i); if i < (p.tracos as Array).size() and p.tracos[i] != null: hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.pincelada.connect(diz_); await m.rito.conduz("", plano, tr, func(u: float) -> void: b.calma = u, 0.9); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); plano.queue_free(); j.corpo.base("loco", 0.3)
	Sound.toca("vento", 2.0, 0.9); Sound.toca("completo"); fx.clarao(Vector3(x + 1.0, y + 2.2, 0.4), 6.0, 0.6, 1.0, 1.4); m.mundo.noite(0.0, 5.0); cam.cena(Vector3(x + 1.5, y + 2.6, 10.6), Vector3(x - 3.0, y + 4.2, -8.0), 1.6, 50.0); b.create_tween().tween_property(b, "vai", 1.0, 6.0).set_trans(Tween.TRANS_SINE); for k in 7: Sound.toca("nota", -5.0, PaintGap.ESCALA[k % 7]); await espera(0.5)
	await falas(p.get("depois", [])); hud.cala(); b.queue_free()
