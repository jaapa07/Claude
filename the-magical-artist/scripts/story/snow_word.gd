extends StoryScene
## Ele escreve na neve o que não diz, e a palavra sobe para o céu, do tamanho do grito (capítulo 21). passo: {quem, x, palavra, antes: falas, depois: falas}
## Antes da última fala, a palavra treme e desce em flocos: foi assim que a montanha respondeu.
func _cena(p: Dictionary) -> void:
	hud.cala(); var v: Villager = m.gente[p.quem]; var x: float = p.x; var o := Vector3(x, chao(x) + 0.05, 0.3); v.poe(Vector3(x - 1.5, chao(x - 1.5), -0.3), 1.0); await j.vai_para(Vector3(x + 1.5, 0, -0.4), 2.6); j.vira(o); cam.cena(o + Vector3(-0.2, 2.0, 5.8), o + Vector3(-0.2, 0.75, -0.6), 1.0, 42.0); await falas(p.antes); hud.cala()
	var t: String = Cast.texto(p.palavra); var ceu := Vector3(x, chao(x) + 5.75, -7.0); var letras: Array[Label3D] = []; var f := UiKit.fonte("titulo"); var px := 0.0105; var total := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 220).x * px; var ao := 0.0
	v.olha(o); load("res://scripts/story/hands_say.gd").faz(v, "aponta", 3.0); await espera(0.5)
	cam.cena(Vector3(x, chao(x) + 1.9, 10.2), Vector3(x, chao(x) + 1.72, -1.0), 2.6, 44.0)
	for k in t.length():
		var larg := f.get_string_size(t[k], HORIZONTAL_ALIGNMENT_LEFT, -1, 220).x * px; var r := Label3D.new(); r.font = f; r.text = t[k]; r.font_size = 220; r.pixel_size = px; r.outline_size = 26; r.modulate = Color("fff6dc"); r.outline_modulate = Color("3b62b4"); r.no_depth_test = true; r.render_priority = 2; r.outline_render_priority = 1; Game.nivel.add_child(r); letras.append(r)
		var ate := ceu + Vector3(-total / 2.0 + ao + larg / 2.0, 0, 0); ao += larg; r.global_position = o + Vector3(-0.8 + 1.6 * k / t.length(), 0.1, 0); r.scale = Vector3.ONE * 0.16; fx.respingo(r.global_position, Vector3.UP, 3.0, 6, [Color("ffffff"), Color("dcebf8")], 0.08, 0.7); Sound.toca("raspa", -10.0, randf_range(1.2, 1.6))
		var tw := r.create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT); tw.tween_property(r, "global_position", ate, 1.1); tw.tween_property(r, "scale", Vector3.ONE, 1.1); await espera(0.17)
	await espera(0.5); v.olha(ceu); j.vira(ceu); Sound.toca("sininho", -6.0, 0.8); await espera(1.3)
	var d: Array = p.depois; await falas(d.slice(0, -1)); hud.cala(); cam.treme(0.35); Sound.toca("pesado", -6.0, 0.6)
	for r in letras:
		for k in 5: fx.respingo(r.global_position + Vector3(randf_range(-0.5, 0.5), randf_range(-0.6, 0.6), 0.2), Vector3(randf_range(-0.4, 0.4), -0.6, 0.3), 2.0, 9, [Color("ffffff"), Color("dcebf8")], 0.16, 1.6)
		var tw := r.create_tween().set_parallel(); tw.tween_property(r, "global_position:y", r.global_position.y - randf_range(1.4, 2.6), 1.1).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); tw.tween_property(r, "rotation:z", randf_range(-0.5, 0.5), 1.1); tw.tween_property(r, "modulate:a", 0.0, 1.0); tw.tween_property(r, "outline_modulate:a", 0.0, 1.0); tw.chain().tween_callback(r.queue_free); await espera(0.06)
	v.olha(o); await espera(0.7); v.gesto("triste", 6.0); await falas(d.slice(-1)); hud.cala(); v._olha = null
