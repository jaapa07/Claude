extends "res://tools/testes/diversao.gd"
## Retratos provisórios da gente da cidade parada (capítulo 23), tirados dos corpos da festa. Saem em --fotos=pasta, 420 x 420 com fundo transparente. --criterios=res://tools/testes/retratos_cidade.gd
const QUEM := {"padeiro": [["festeiro", 2, 1, "ri", .28, 0], ""], "tocador": [["festeiro", 0, 1, "ri", .26, 2], ""], "menina_bola": [["festeira", 3, 0, "ri", .28, 3], ""], "avo": [["festeira", 2, 3, "parado", .3, 2], "ece9f2"]}
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.missoes._poe_cor(400.0)
	for k: String in QUEM:
		var q: Array = QUEM[k][0]; var v := SubViewport.new(); v.size = Vector2i(840, 840); v.transparent_bg = true; v.own_world_3d = true; v.msaa_3d = Viewport.MSAA_4X; v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; add_child(v)
		var e := WorldEnvironment.new(); var a := Environment.new(); a.background_mode = Environment.BG_COLOR; a.background_color = Color(0, 0, 0, 0); a.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; a.ambient_light_color = Color("fff2e0"); a.ambient_light_energy = 0.7; e.environment = a; v.add_child(e)
		var l := DirectionalLight3D.new(); l.rotation_degrees = Vector3(-32, 28, 0); l.light_color = Color("ffe9c8"); l.light_energy = 1.1; v.add_child(l)
		var p := FrozenPerson.new([0, 0, 16 if k != "tocador" else -14, q[0], q[1], q[2], q[3], q[4], q[5], 1.0, 0]); v.add_child(p); if QUEM[k][1] != "": p._cores[3] = Color(QUEM[k][1])
		p.geada(0.0); for c in p.get_children(): if c is MeshInstance3D: c.visible = false
		var cam := Camera3D.new(); cam.fov = 20.0; v.add_child(cam); await _seg(0.6); p.geada(0.0); var r := p.corpo.rosto(); cam.look_at_from_position(r + Vector3(0, 0.03, 2.15), r + Vector3(0, -0.06, 0)); cam.current = true; await _seg(0.5); RenderingServer.render_loop_enabled = true; for i in 3: await RenderingServer.frame_post_draw
		v.get_texture().get_image().save_png("%s/%s.png" % [pasta, k])
	get_tree().quit()
