extends SceneTree
func _initialize() -> void:
	var cena := Node3D.new()
	root.add_child(cena)
	var v = load("res://visual_rpg_arcano.gd").new()
	v.name = "Visual"
	cena.add_child(v)  # _ready aplica o visual
	await process_frame
	var sun: DirectionalLight3D = v.get_node("SolEstilizado")
	var we: WorldEnvironment = v.get_node("AmbienteRPG")
	var e := we.environment
	print("sol: ", sun.rotation_degrees, " energia ", sun.light_energy, " modo ", sun.directional_shadow_mode, " dist ", sun.directional_shadow_max_distance)
	print("env: ssao ", e.ssao_enabled, " ", e.ssao_intensity, " ssil ", e.ssil_enabled, " fog ", e.fog_density, " glow lv1/2 ", e.get_glow_level(1), e.get_glow_level(2), " tonemap ", e.tonemap_mode, " exp ", e.tonemap_exposure)
	print("dof: ", we.camera_attributes.dof_blur_far_enabled, " ", we.camera_attributes.dof_blur_far_distance)
	print("atlas: ", ProjectSettings.get_setting("rendering/lights_and_shadows/directional_shadow/size"))
	# toon em uma malha de teste
	var box := MeshInstance3D.new(); box.mesh = BoxMesh.new()
	var m := StandardMaterial3D.new(); m.albedo_color = Color.RED; box.mesh.surface_set_material(0, m)
	cena.add_child(box)
	v.aplicar_toon(cena)
	var tm: ShaderMaterial = box.get_surface_override_material(0)
	print("toon: ", tm.shader.resource_path, " cor ", tm.get_shader_parameter("cor"), " contorno ", tm.next_pass.shader.resource_path)
	# segunda aplicação reutiliza os nós
	v.qualidade = 0; v.configurar_cena()
	print("filhos apos reaplicar: ", v.get_child_count(), " dist baixa ", sun.directional_shadow_max_distance)
	quit()
