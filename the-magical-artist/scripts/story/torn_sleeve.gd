extends StoryScene
## A manga rasgada: ele passa o dedo pela marca dos dentes. O que falta ali é o que conta: não há sangue.

func _cena(p: Dictionary) -> void:
	var o: Vector3 = m.mundo.marcos[p.get("marco", "manga")]; o += Vector3(0, p.get("alto", 0.85), 0.15); var lugar := Vector3(o.x - 1.4, 0, clampf(o.z + 1.5, -2.0, 1.4)); lugar.y = chao(lugar.x); cam.cena(o + Vector3(-0.45, 0.35, 4.6), o + Vector3(-0.35, -0.05, 0), 1.1, 36.0); await j.vai_para(lugar, 2.6); j.vira(o); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.35); var l := PackedVector2Array(); for i in 33: var a := PI * (1.08 + 0.84 * i / 32.0); l.append(Vector2(cos(a) * 0.46, sin(a) * 0.30 + 0.12))
	var dentes: Array = []; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("fff3d6"); var bola := SphereMesh.new(); bola.radius = 0.032; bola.height = 0.09
	for i in 7: var d := MeshInstance3D.new(); d.mesh = bola; d.material_override = mt; plano.add_child(d); var q := l[2 + i * 4 + int(i > 3)]; d.position = Vector3(q.x, q.y, 0); d.scale = Vector3.ONE * 0.01; dentes.append(d)
	var est := {"n": 0}; var leva := func(u: float) -> void:
		while est.n < mini(int(u * 7.4), 7): var d: Node3D = dentes[est.n]; est.n += 1; Sound.toca("nota", -9.0, 0.9 + 0.08 * est.n); d.create_tween().tween_property(d, "scale", Vector3.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ffd98a"), Color("ffffff")]; await m.rito.conduz("", plano, [l], leva, 0.5); m.rito.guarda(); m.rito.cores = []; j.corpo.base("loco", 0.3); await falas(p.get("depois", [])); hud.cala(); plano.queue_free()
