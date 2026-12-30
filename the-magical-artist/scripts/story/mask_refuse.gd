extends StoryScene
## "Esta esquece por você." A máscara que ele mesmo pintou vem até o rosto dele; recusar é um gesto da mão: virá-la para baixo.
## passo: {antes, chega: [[quem, texto]], depois}

func _cena(p: Dictionary) -> void:
	await falas(p.get("antes", [])); hud.cala(); var o := j.global_position + Vector3(0.80, 1.36, 0.85); var de := m.festa.quem("dono"); var f := MaskFace.new(true); Game.nivel.add_child(f); f.scale = Vector3.ONE * 0.35; f.visible = false
	if de is MaskMaker: de.oferece(); await espera(1.1); f.global_position = de.mao().global_position + Vector3(0, 0.12, 0.1)
	else: f.global_position = de.global_position + Vector3(0.2, 1.2, 0.5) if de else o + Vector3(1, 0, -1)
	f.visible = true; j.vira(o)
	cam.cena(o + Vector3(-0.30, 0.30, 3.6), o + Vector3(-0.25, -0.05, 0), 1.6, 35.0); var tw := f.create_tween().set_parallel().set_trans(Tween.TRANS_SINE); tw.tween_property(f, "global_position", o, 1.6); tw.tween_property(f, "scale", Vector3.ONE * 0.8, 1.6); Sound.toca("vira", -8.0, 0.7); await espera(1.7); f.solta_no_ar()
	for q: Array in p.get("chega", []): await diz(q[0], q[1], q[2] if q.size() > 2 else ""); f.create_tween().tween_property(f, "position:x", f.position.x - 0.10, 0.8)         # a cada frase ela chega mais perto
	hud.cala(); f.flutua = false; var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = f.global_position + Vector3(0, 0, 0.25); var arco := PackedVector2Array(); for i in 41: var a := PI * 0.5 - PI * i / 40.0; arco.append(Vector2(cos(a) * 0.42, sin(a) * 0.55))
	m.rito.sozinho = Game.auto; m.rito.calado = true; await m.rito.conduz("", plano, [arco], func(u: float) -> void: f.rotation.x = PI * smoothstep(0.0, 1.0, u), 0.42); m.rito.guarda(); m.rito.calado = false; plano.queue_free(); f.rotation.x = PI; Sound.toca("tampa", -2.0, 0.8); cam.treme(0.18); j.corpo.base("loco", 0.3)
	var t2 := f.create_tween().set_parallel().set_trans(Tween.TRANS_SINE); t2.tween_property(f, "position:y", f.position.y - 0.75, 0.7); t2.tween_property(f, "scale", Vector3.ONE * 0.45, 0.7); await espera(1.1); (de.recolhe() if de is MaskMaker else null); await falas(p.get("depois", [])); hud.cala(); f.queue_free()
