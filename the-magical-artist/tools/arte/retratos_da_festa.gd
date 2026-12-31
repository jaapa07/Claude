extends SceneTree
# Retratos da gente da festa, tirados do próprio modelo: godot --path . --rendering-driver opengl3 -s tools/arte/retratos_da_festa.gd -- <pasta de saída>
const QUEM := [["liberto", "festeiro", -1, 6, 2, -14.0], ["mulher", "festeira", 0, 0, -1, 14.0], ["mulher_livre", "festeira", -1, 0, 1, 14.0]]      # nome, corpo, máscara, roupa, rosto, giro
func _initialize() -> void: _m.call_deferred()
func _m() -> void:
	for q: Array in QUEM:
		var v := SubViewport.new(); v.size = Vector2i(1024, 1024); v.transparent_bg = true; v.own_world_3d = true; v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; v.msaa_3d = Viewport.MSAA_4X; root.add_child(v)
		var e := WorldEnvironment.new(); e.environment = Environment.new(); e.environment.background_mode = Environment.BG_COLOR; e.environment.background_color = Color(0, 0, 0, 0); e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.environment.ambient_light_color = Color("fff4ea"); e.environment.ambient_light_energy = 0.42; v.add_child(e)
		var l := DirectionalLight3D.new(); l.rotation_degrees = Vector3(-34, 28, 0); l.light_energy = 0.95; l.light_color = Color("fff1dc"); v.add_child(l)
		var c = load("res://scripts/npc/festival_body.gd").new(q[1], q[2], q[3], 0); v.add_child(c); c.tinta(0.0); if q[4] >= 0: c.ganha_rosto(q[4])
		c.rotation.y = deg_to_rad(q[5]); c.ap.play("parado"); c.ap.seek(0.0, true); c.ap.pause(); await process_frame; var r: Vector3 = c.rosto()
		var cam := Camera3D.new(); cam.fov = 20; v.add_child(cam); cam.position = r + Vector3(0, 0.02, 2.05); cam.look_at(r + Vector3(0, -0.075, 0)); cam.current = true
		for i in 12: await process_frame
		v.get_texture().get_image().save_png("%s/%s.png" % [OS.get_cmdline_user_args()[0], q[0]]); v.queue_free(); await process_frame
	print("pronto"); quit()
