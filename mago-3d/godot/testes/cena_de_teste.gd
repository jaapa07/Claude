extends SceneTree
# Monta uma cena mínima, aplica o visual e salva um quadro renderizado.
func _initialize() -> void:
	var cena := Node3D.new(); root.add_child(cena)
	var chao := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2(80, 80); chao.mesh = pm
	var mc := StandardMaterial3D.new(); mc.albedo_color = Color("#b9ab90"); chao.material_override = mc; cena.add_child(chao)
	var modelos := Node3D.new(); modelos.name = "Modelos"; cena.add_child(modelos)
	var cores := [Color("#5b31c6"), Color("#c8492e"), Color("#3a5fd0"), Color("#f3e6cb"), Color("#7d4b2a")]
	for i in 9:
		var mi := MeshInstance3D.new()
		mi.mesh = [BoxMesh.new(), SphereMesh.new(), CylinderMesh.new(), PrismMesh.new()][i % 4]
		var m := StandardMaterial3D.new(); m.albedo_color = cores[i % cores.size()]; mi.mesh.surface_set_material(0, m)
		mi.position = Vector3((i % 3 - 1) * 2.6, 0.5 + (i % 2) * 0.3, -int(i / 3) * 3.0)
		mi.scale = Vector3.ONE * (1.0 + (i % 3) * 0.35)
		modelos.add_child(mi)
	for k in 6:  # torres ao fundo para testar neblina e desfoque
		var t := MeshInstance3D.new(); var cm := CylinderMesh.new(); cm.height = 14; cm.top_radius = 2; cm.bottom_radius = 2.4; t.mesh = cm
		var mt := StandardMaterial3D.new(); mt.albedo_color = Color("#dcd4c3"); cm.surface_set_material(0, mt)
		t.position = Vector3(-30 + k * 12, 7, -70 - k * 8); modelos.add_child(t)
	var cam := Camera3D.new(); cena.add_child(cam); cam.look_at_from_position(Vector3(0, 4.5, 9), Vector3(0, 1, -4)); cam.current = true
	var v = load("res://visual_rpg_arcano.gd").new(); v.name = "Visual"
	v.raiz_dos_modelos = NodePath("../Modelos"); v.aplicar_toon_nos_modelos = true
	cena.add_child(v)
	for i in 30: await process_frame
	var img := root.get_viewport().get_texture().get_image()
	img.save_png("res://quadro.png"); print("salvo ", img.get_size())
	quit()
