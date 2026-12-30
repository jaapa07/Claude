extends StoryScene
## A máscara em branco: ele pinta nela, com o dedo, o rosto que quiser esquecer. passo: {x, z, y, antes, tracos: [[quem, texto]], depois}

func _cena(p: Dictionary) -> void:
	var o := m.bichos.ponto(p.x, p.z) + Vector3(0, float(p.get("y", 1.04)) + 0.30, 0.42); j.vira(o); j.vai_para(o + Vector3(-1.15, 0, 0.25), 2.0); cam.cena(o + Vector3(0.30, 0.38, 3.2), o + Vector3(-0.12, -0.02, 0), 1.0, 36.0); await falas(p.get("antes", [])); hud.cala()
	var f := MaskFace.new(); Game.nivel.add_child(f); f.global_position = o + Vector3(0, -0.30, -0.3); f.rotation.x = -0.45; f.scale = Vector3.ONE * 0.6; var tw := f.create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(f, "global_position", o, 0.5); tw.tween_property(f, "scale", Vector3.ONE, 0.5); tw.tween_property(f, "rotation:x", -0.12, 0.5); Sound.toca("tampa", -6.0); await espera(0.55)
	var diz_ := func(i: int) -> void: if i < (p.tracos as Array).size(): hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("2f6fe4"), Color("e6f6ff")]; m.rito.pincelada.connect(diz_); await m.rito.conduz("", f, MaskFace.tracos(), f.leva, 0.34); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); m.rito.cores = []; f.leva(1.0); Sound.toca("premio", -4.0); fx.clarao(o + Vector3(0, 0, 0.2), 1.6, 0.5, 0.8, 1.0); j.corpo.base("loco", 0.3); await espera(0.9)
	hud.voz.limpa(); await falas(p.get("depois", [])); hud.cala(); var t2 := f.create_tween().set_parallel(); t2.tween_property(f, "scale", Vector3.ONE * 0.05, 0.45); t2.tween_property(f, "global_position", j.corpo.livro.centro(), 0.45); t2.chain().tween_callback(f.queue_free); Sound.toca("papel", -5.0, 1.2); await espera(0.45)
