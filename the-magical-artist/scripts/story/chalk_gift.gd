extends StoryScene
## O giz da menina (capítulo 9): o Sakray desenha com ele a menina da estrada, num pedaço de papel, e o papel passa de mão em mão.
## passo: {de: papel de quem deu o giz, para: quem recebe (da festa), tracos: [[quem, texto] por pincelada]}

func _riscos() -> Array:
	var c := PackedVector2Array(); for i in 41: c.append(Vector2.from_angle(PI * 0.5 + TAU * i / 40.0) * Vector2(0.34, 0.38))
	return [c, Footprints.liso([Vector2(-0.22, 0.05), Vector2(-0.14, 0.14), Vector2(-0.06, 0.05)]), Footprints.liso([Vector2(0.06, 0.05), Vector2(0.14, 0.14), Vector2(0.22, 0.05)]), Footprints.liso([Vector2(-0.18, -0.10), Vector2(-0.09, -0.19), Vector2(0.0, -0.22), Vector2(0.09, -0.19), Vector2(0.18, -0.10)])]

func _cena(p: Dictionary) -> void:
	var a: Villager = m.gente[p.de]; var b := m.festa.quem(p.para); if b == null: return
	hud.cala()
	var f := MaskFace.new(); f.riscos = _riscos(); Game.nivel.add_child(f); f.scale = Vector3.ONE * 0.05; var meio := (j.global_position + b.global_position) / 2.0; f.global_position = Vector3(meio.x, b.global_position.y + 1.35, 0.6); f.create_tween().tween_property(f, "scale", Vector3.ONE * 0.62, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("papel", -2.0, 1.1)
	cam.cena(f.global_position + Vector3(0.2, 0.05, 2.9), f.global_position + Vector3(0.2, -0.05, 0), 0.8, 34.0); a.olha(f.global_position); await espera(0.6); var diz_ := func(i: int) -> void: if i < (p.tracos as Array).size() and p.tracos[i] != null: hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.pincelada.connect(diz_); await m.rito.conduz("", f, f.riscos, f.leva, 0.4); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); f.leva(1.0); Sound.toca("completo", -3.0); a.feliz(1.4); j.corpo.base("loco", 0.3); await espera(0.7)
	var o := b.global_position; cam.cena(o + Vector3(-0.4, 1.3, 3.6), o + Vector3(-0.3, 1.05, 0), 0.9, 34.0); var t := f.create_tween().set_parallel(); t.tween_property(f, "global_position", (b.call("mao", "R") as Vector3) + Vector3(0, 0.12, 0.14), 0.9).set_trans(Tween.TRANS_SINE); t.tween_property(f, "scale", Vector3.ONE * 0.22, 0.9); await espera(1.1); fx.clarao(f.global_position + Vector3(0, 0, 0.1), 0.9, 0.5, 0.7, 1.0); Sound.toca("nota", -6.0, 1.2); await espera(0.8); f.queue_free()
