extends StoryScene
## Pegadas de gente que, no meio do caminho, viram de raposa (capítulo 19). passo: {de, muda, ate, z}
func _cena(p: Dictionary) -> void:
	var marcas: GDScript = load("res://scripts/story/sand_marks.gd"); var z: float = p.get("z", 0.5); var s: Node3D = marcas.new(); Game.nivel.add_child(s); var n: int = s.pegadas(p.de, p.muda, z, 0.40, Color("4f6f97")); for i in n: s.mostra(i, 0.9)
	var x: float = p.muda + 0.5; var i := 0; var tx := UiKit.painel("pegada")
	while x < p.ate:
		var q := QuadMesh.new(); q.size = Vector2(0.24, 0.24); var o := MeshInstance3D.new(); o.mesh = q; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.material_override = marcas._mat(tx, Color("4f6f97")); Game.nivel.add_child(o); o.position = Vector3(x, chao(x) + 0.035, z - 0.12 * (1.0 if i % 2 else -1.0) - 0.10 * (i / 2 % 2)); o.rotation = Vector3(-PI / 2, 0, -PI / 2); x += 0.34; i += 1
