extends StoryScene
## O pedaço de capa que o lobo guardou todos esses anos. O fio do bordado se soltou: o jogador o costura de novo e o Sakray reconhece o desenho.

func _cena(p: Dictionary) -> void:
	var l := m.bichos.lobo; hud.acaba_pressa(); var o := j.global_position + Vector3(1.0, 1.35, 0.4); if is_instance_valid(l): l.vira(j.global_position); l.gesto("fareja", 1.4)
	cam.cena(o + Vector3(-0.45, 0.05, 5.2), o + Vector3(-0.45, -0.60, 0), 1.1, 36.0); j.vira(o); await falas(p.get("antes", [])); hud.cala(); cam.cena(o + Vector3(-0.45, 0.25, 5.2), o + Vector3(-0.45, -0.15, 0), 0.6, 36.0)
	var pano := StoryScene.quadro(UiKit.painel("capa_bordada"), Vector2(1.7, 1.7)); Game.nivel.add_child(pano); pano.global_position = o + Vector3(0.6, -1.0, -0.3); pano.scale = Vector3.ONE * 0.3; Sound.toca("papel", -4.0, 0.8); var tw := pano.create_tween().set_parallel(); tw.tween_property(pano, "global_position", o, 0.9).set_trans(Tween.TRANS_SINE); tw.tween_property(pano, "scale", Vector3.ONE, 0.9); await espera(1.0); await falas(p.get("olha", [])); hud.cala()
	var fio := Costura.new(); pano.add_child(fio); fio.position.z = 0.02; m.rito.sozinho = Game.auto; m.rito.calado = true; m.rito.cores = [Color("e8a21c"), Color("fff0b8")]; await m.rito.conduz("", pano, [Costura.lanterna()], fio.leva, 0.55); m.rito.guarda(); m.rito.cores = []; m.rito.calado = false; fio.leva(1.0)
	Sound.musica("triste", 1.6); fx.clarao(o + Vector3(0, 0, 0.2), 2.2, 0.8, 0.8, 0.6); j.corpo.base("loco", 0.3); j.corpo.rosto("fechado"); await espera(1.6)
	for f: Array in p.depois:
		if f[0] == "": hud.cala(); await espera(float(f[1])); continue
		await diz(f[0], f[1], f[2] if f.size() > 2 else "")
	hud.cala(); j.corpo.rosto("normal"); var t2 := pano.create_tween().set_parallel(); t2.tween_property(pano, "scale", Vector3.ONE * 0.05, 0.6); t2.tween_property(pano, "global_position", j.corpo.livro.centro(), 0.6); t2.chain().tween_callback(pano.queue_free); await espera(0.6)
	if p.resumo not in Game.dados.memorias: Game.dados.memorias.append(p.resumo)

## O fio do bordado, que aparece conforme a mão passa: uma lanterna de um traço só.
class Costura extends MeshInstance3D:
	var _im := ImmediateMesh.new()
	func _init() -> void: mesh = _im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.render_priority = 1; material_override = mt; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	static func lanterna() -> PackedVector2Array: return Footprints.liso([Vector2(0.0, 0.52), Vector2(0.0, 0.36), Vector2(-0.18, 0.31), Vector2(-0.33, 0.10), Vector2(-0.31, -0.16), Vector2(-0.14, -0.32), Vector2(0.14, -0.32), Vector2(0.31, -0.16), Vector2(0.33, 0.10), Vector2(0.18, 0.31), Vector2(0.02, 0.30), Vector2(-0.06, 0.04), Vector2(0.0, -0.18), Vector2(0.08, 0.0), Vector2(0.01, 0.16)])
	func leva(u: float) -> void:
		var p := lanterna(); var n := clampi(int(u * p.size()), 0, p.size() - 1); _im.clear_surfaces(); if n < 1: return
		_im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
		for i in n:                                                                          # pontos de costura, com um vão entre eles
			if i % 3 == 2: continue
			var a := p[i]; var b := p[i + 1]; var l := (b - a).normalized().orthogonal() * 0.022
			for q: Vector2 in [a + l, b + l, b - l, a + l, b - l, a - l]: _im.surface_set_color(Color("ffc84a") if i % 3 == 0 else Color("e79a1e")); _im.surface_add_vertex(Vector3(q.x, q.y, 0))
		_im.surface_end()
