extends StoryScene
## Ele escreve na neve o que não diz (capítulo 21). passo: {quem, x, palavra, antes: falas, depois: falas}
func _cena(p: Dictionary) -> void:
	hud.cala(); var v: Villager = m.gente[p.quem]; var x: float = p.x; var o := Vector3(x, chao(x) + 0.05, 0.55); v.poe(Vector3(x - 1.7, chao(x - 1.7), -0.3), 1.0); await j.vai_para(Vector3(x + 2.1, 0, -0.5), 2.6); j.vira(o); cam.cena(o + Vector3(-0.2, 2.0, 5.4), o + Vector3(-0.2, 0.9, -0.6), 1.0, 42.0); await falas(p.antes); hud.cala()
	var r := Label3D.new(); r.font = UiKit.fonte("titulo"); r.font_size = 120; r.pixel_size = 0.0052; r.outline_size = 10; r.modulate = Color("2b4f96"); r.outline_modulate = Color("7ea6dc"); r.rotation.x = deg_to_rad(-78.0); r.no_depth_test = true; r.render_priority = 2; r.double_sided = true; Game.nivel.add_child(r); r.global_position = o; var t: String = Cast.texto(p.palavra)
	v.olha(o); load("res://scripts/story/hands_say.gd").faz(v, "aponta", 9.0); cam.cena(o + Vector3(0.2, 3.0, 4.9), o + Vector3(0.2, -0.15, 0.3), 1.2, 42.0); await espera(0.6)
	for k in t.length(): r.text = t.left(k + 1); Sound.toca("raspa", -10.0, randf_range(1.2, 1.6)); fx.respingo(o + Vector3(-0.9 + 1.8 * k / t.length(), 0.05, 0), Vector3.UP, 1.4, 4, [Color("ffffff"), Color("dcebf8")], 0.07, 0.5); await espera(0.24)
	v._para(); await espera(0.9); await falas(p.depois); hud.cala(); v._olha = null; var tw := m.create_tween(); tw.tween_interval(6.0); tw.tween_property(r, "modulate:a", 0.0, 2.0); tw.parallel().tween_property(r, "outline_modulate:a", 0.0, 2.0); tw.tween_callback(r.queue_free)
