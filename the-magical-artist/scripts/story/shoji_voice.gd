extends StoryScene
## O colega de capuz: só a sombra dele no papel de uma porta, escrevendo. passo: {x, z, y, falas, vai (some no fim)}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.get("y", 1.25)), float(p.get("z", -3.4))); var s := quadro(load("res://assets/story/colega_corpo.webp"), Vector2(2.5, 2.5)); (s.material_override as StandardMaterial3D).albedo_color = Color(0.13, 0.11, 0.22, 0.86) ; Game.nivel.add_child(s); s.global_position = o; visto(s, 0.0)
	await j.vai_para(Vector3(p.x - 1.5, 0, 0.3), 2.6); j.vira(o); cam.cena(o + Vector3(-0.5, 0.5, 7.4), o + Vector3(-0.5, -0.25, 0), 1.2, 38.0); s.create_tween().tween_property(s, "material_override:albedo_color:a", 1.0, 0.8); Sound.toca("pena", -8.0, 0.8); var b := s.create_tween().set_loops(); b.tween_property(s, "rotation:z", 0.018, 1.1).set_trans(Tween.TRANS_SINE); b.tween_property(s, "rotation:z", -0.012, 1.2).set_trans(Tween.TRANS_SINE)
	await falas(p.falas); hud.cala(); s.create_tween().tween_property(s, "material_override:albedo_color:a", 0.0, 0.7); await espera(0.7); s.queue_free()
