extends StoryScene
## O gigante caiu aberto no peito: em vez de matar, o jogador costura o rasgo, três pontos com o pincel. passo: {antes, meio, depois}
func _cena(p: Dictionary) -> void:
	var e := m.chefe_e; var tem := is_instance_valid(e); var x: float = clampf(e.global_position.x, 204.0, 231.0) if tem else float(p.x); var z: float = e.global_position.z + 1.7 if tem else -1.2; var o := Vector3(x, chao(x) + 2.35, z)
	if tem: e.set_physics_process(false); e.visible = true; e.create_tween().tween_property(e, "rotation:y", -0.12, 0.8)
	Game.invocacoes.limpa(); await j.vai_para(Vector3(x - 2.6, 0, 0.4), 3.0); j.vira(o); cam.cena(o + Vector3(-0.9, 0.5, 8.2), o + Vector3(-0.5, -0.1, 0), 1.2, 40.0); await falas(p.antes); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o; var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(3.6, 2.6)); plano.add_child(folha); folha.position.z = -0.04; var fenda := Rasgo.new(); plano.add_child(fenda); fenda.poe(0.0); Sound.toca("papel", 0.0, 0.6); await espera(0.6); m.rito.sozinho = Game.auto
	for k in 3:
		var a := -0.95 + k * 0.72; var l: Array = [PackedVector2Array([Vector2(a - 0.12, -0.62), Vector2(a + 0.02, -0.2), Vector2(a + 0.14, 0.2), Vector2(a + 0.30, 0.62)])]
		await m.rito.conduz("", plano, l, func(u: float) -> void: fenda.poe((k + u) / 3.0), 1.0, true); m.rito.larga_pincel(); Sound.toca("corda", -2.0, 0.9 + 0.12 * k); Sound.toca("nota", -4.0, PaintGap.ESCALA[k + 1]); cam.treme(0.12)
		if k < p.meio.size(): hud.voz.ja(p.meio[k][0], p.meio[k][1])
	await espera(0.4); Sound.toca("conquista"); fx.clarao(o + Vector3(0, 0, 0.4), 6.0, 0.8, 1.4, 1.8); m.rito.guarda(); folha.create_tween().tween_property(folha, "material_override:albedo_color:a", 0.0, 0.8); fenda.some(); j.corpo.base("loco", 0.3)
	for k in 30: fx.flui(o + Vector3(randf_range(-2.4, 2.4), randf_range(-1.4, 2.6), 0.3), func() -> Vector3: return o + Vector3(randf_range(-9, 9), 7.0, -5.0), 1, 1.2, "luz", 0.13, 1.6); if k % 6 == 0: Sound.toca("vira", -5.0, randf_range(0.8, 1.2)); await espera(0.05)
	await falas(p.depois); hud.cala(); plano.queue_free()

## O rasgo no papel: um losango escuro que se fecha da esquerda para a direita.
class Rasgo extends MeshInstance3D:
	var im := ImmediateMesh.new()
	func _init() -> void: mesh = im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.albedo_color = Color("1a0f2c"); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt
	func poe(u: float) -> void:
		im.clear_surfaces(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
		for i in 25:
			var k := i / 24.0; var ab := 0.42 * sin(k * PI) * (0.75 + 0.25 * sin(i * 2.7)) * (1.0 - smoothstep(0.0, 0.16, u * 1.16 - k)) + 0.008; var x := lerpf(-1.35, 1.25, k); var y := 0.09 * sin(i * 1.9); im.surface_add_vertex(Vector3(x, y - ab, 0)); im.surface_add_vertex(Vector3(x, y + ab, 0))
		im.surface_end()
	func some() -> void: create_tween().tween_property(self, "material_override:albedo_color:a", 0.0, 0.6)
