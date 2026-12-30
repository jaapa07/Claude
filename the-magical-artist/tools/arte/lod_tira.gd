extends SceneTree
## godot --headless --path . -s tools/arte/lod_tira.gd -- pasta characters/sakray/sakray ... : grava as malhas como o Godot as importou, para leve.py --lod
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	for arq in a.slice(1):
		var o: Node = (load("res://assets/%s.glb" % arq) as PackedScene).instantiate(); var f := FileAccess.open(a[0].path_join(arq.get_file() + ".malha"), FileAccess.WRITE); var l := o.find_children("*", "MeshInstance3D", true, false); f.store_32(l.size())
		for mi: MeshInstance3D in l:
			f.store_32(mi.mesh.get_surface_count())
			for s in mi.mesh.get_surface_count():
				var q := mi.mesh.surface_get_arrays(s); f.store_32(q[0].size()); f.store_32(q[Mesh.ARRAY_INDEX].size())
				for c in [q[0].to_byte_array(), q[1].to_byte_array(), q[Mesh.ARRAY_TEX_UV].to_byte_array(), q[Mesh.ARRAY_INDEX].to_byte_array()]: f.store_buffer(c)
		o.free()
	quit()
