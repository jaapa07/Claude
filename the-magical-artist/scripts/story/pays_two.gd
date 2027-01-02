extends StoryScene
## A passagem de dois (capítulo 29): no orbe, um homem de costas desce as palafitas com uma cesta de giz e paga a passagem de dois. Está sozinho. Ninguém vê o rosto dele, nem a cena comenta quem é.
## passo: {id, antes, ve, paga, vai, depois: falas}
func _cena(p: Dictionary) -> void:
	var o := PastOrb.aqui(); var l: PastOrb.Lugar = o.lugares[p.id]; var b := DeepDark.aqui(); b.preso = 0.6; var x: float = l.x; var y := chao(x); o.preso = true
	var h := l.gente[0]; var q := l.gente[1]; var barco: Node3D = l._ontem.get_child(0); h.position = Vector3(x + 0.6, y, 1.9); h.rotation_degrees.y = 180.0; h.toca("parado", 0.0); var cesta := _cesta(); h.add_child(cesta); cesta.position = Vector3(0.36, 0.62, 0.05); await falas(p.antes); hud.cala()
	await j.vai_para(Vector3(x - 2.6, 0, 0.4), 2.6); j.vira(Vector3(x, y, -2)); var k := 0
	for n: String in p.get("junto", []): var v: Villager = m.gente[n]; v.segue(0.0); v.poe(Vector3(x - 3.7 - 0.9 * k, y, -0.4 - 0.3 * k), 1.0); k += 1
	if o.aberto != l: o.abre(l)
	cam.cena(Vector3(x - 0.3, y + 2.5, 8.8), Vector3(x + 0.1, y + 0.55, -2.2), 1.2, 44.0); await espera(1.2); h.toca("anda", 0.2, 0.7); var tw := h.create_tween(); tw.tween_property(h, "position:z", -1.7, 2.6); await falas(p.ve); hud.cala(); if tw.is_running(): await tw.finished
	h.toca("parado", 0.3); q.toca("fala_a", 0.3); await espera(0.6); var moeda := _moedas(h, q); Sound.toca("tampa", -6.0, 1.9); await espera(0.45); Sound.toca("tampa", -6.0, 2.1); await espera(0.5); await falas(p.paga); hud.cala(); for n: Node3D in moeda: if is_instance_valid(n): n.queue_free()
	var de := barco.position; h.toca("anda", 0.2, 0.7); var t2 := h.create_tween(); t2.tween_property(h, "position", Vector3(x + 0.9, y - 0.45, -3.9), 1.3); await t2.finished; h.toca("sentada", 0.5); var hp := h.position; var qp := q.position
	l.create_tween().tween_method(func(u: float) -> void: var d := Vector3(2.2, 0, -7.0) * u * u; barco.position = de + d; h.position = hp + d; q.position = qp + d, 0.0, 1.0, 5.0); await espera(1.2); await falas(p.vai); hud.cala()
	o.preso = false; o.fecha(); await espera(0.9); cam.cena(Vector3(x - 2.2, y + 1.9, 7.2), Vector3(x - 2.2, y + 0.95, -0.4), 1.2, 42.0); await falas(p.depois); hud.cala(); b.preso = -1.0
## A cesta, com o giz colorido aparecendo por cima.
func _cesta() -> Node3D:
	var n := Node3D.new(); var c := WorldKit.peca("pote"); c.scale = Vector3(0.42, 0.30, 0.42); c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(c); var k := 0
	for cor: String in ["f4ecd8", "ffd45e", "ff8a7a", "8fc8ff", "a8e08a"]: var g := MeshInstance3D.new(); var s := CylinderMesh.new(); s.top_radius = 0.022; s.bottom_radius = 0.022; s.height = 0.20; s.radial_segments = 6; g.mesh = s; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color(cor); g.material_override = mt; g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(g); g.position = Vector3(0.07 * cos(k * 1.3), 0.27, 0.07 * sin(k * 1.3)); g.rotation = Vector3(0.3 * sin(k * 2.0), 0, 0.35 * cos(k * 1.7)); k += 1
	return n
func _moedas(h: Node3D, q: Node3D) -> Array:
	var l: Array = []
	for i in 2:
		var g := MeshInstance3D.new(); var s := CylinderMesh.new(); s.top_radius = 0.075; s.bottom_radius = 0.075; s.height = 0.02; s.radial_segments = 14; g.mesh = s; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("ffd45e"); g.material_override = mt; g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(g); var a := h.global_position + Vector3(0.1, 1.0, -0.3); var c := q.global_position + Vector3(0.1 * i, 0.95, 0.3); g.global_position = a; g.rotation.x = 1.2; l.append(g)
		var tw := g.create_tween(); tw.tween_interval(0.45 * i); tw.tween_method(func(u: float) -> void: g.global_position = a.lerp(c, u) + Vector3(0, 0.9 * 4.0 * u * (1.0 - u) * 0.5, 0); g.rotation.x = 1.2 + u * 14.0, 0.0, 1.0, 0.6)
	return l
