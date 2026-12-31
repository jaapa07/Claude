extends StoryScene
## O gigante de papel dormindo no fundo do pátio (capítulo 15). Fica lá até o fim da missão; `respira` é chamado por tiptoe.gd. passo: {x}
static var corpo: Node3D
func _cena(p: Dictionary) -> void:
	if is_instance_valid(corpo) or not BigBoss.fichas().has("rasgado"): return
	var b := BigBoss.new(); b.tipo = "rasgado"; b.hostil = false; b.segura = true; Game.combate.add_child(b); b.global_position = Vector3(p.x, chao(p.x), -6.4); b.set_physics_process(false); b.lado = -1.0; b.yaw = -0.35; b.rotation.y = -0.35; corpo = b; await espera(0.1); b.set_process(false); b.toca("tonto", 0.0, 0.45); b.param("energia", 0.3)
static func respira(u: float) -> void: if is_instance_valid(corpo): corpo.scale = Vector3(1.0 + 0.012 * u, 1.0 + 0.045 * u, 1.0 + 0.03 * u)
