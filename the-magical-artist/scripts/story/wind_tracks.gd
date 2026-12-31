extends StoryScene
## Pegadas descalças que o vento já está comendo. passo: {de, ate, z, camera: [[x,y,z],[x,y,z]], falas, fim}

func _cena(p: Dictionary) -> void:
	var s: Node3D = load("res://scripts/story/sand_marks.gd").new(); Game.nivel.add_child(s); var n: int = s.pegadas(p.de, p.ate, p.get("z", 0.5)); for i in n: s.mostra(i, 1.0)
	var c: Array = p.camera; var y := chao(c[0][0]); cam.cena(Vector3(c[0][0], y + c[0][1], c[0][2]), Vector3(c[1][0], y + c[1][1], c[1][2]), 1.2, 38.0); await espera(0.9); await falas(p.get("falas", [])); hud.cala()
	Sound.toca("vento", -8.0, 1.2); Sound.toca("areia", -10.0, 0.8); for i in n: s.create_tween().tween_method(func(v: float) -> void: s.mostra(i, v), 1.0, 0.0, 0.7).set_delay(0.16 * i)
	for k in 5: var x: float = lerpf(p.de, p.ate, k / 4.0); fx.respingo(Vector3(x, chao(x) + 0.1, p.get("z", 0.5)), Vector3(1, 0.4, 0), 2.6, 8, [Color("c99a5e"), Color("f0d6a4")], 0.06, 0.9); await espera(0.32)
	await falas(p.get("fim", [])); hud.cala(); s.create_tween().tween_callback(s.queue_free).set_delay(3.0)
