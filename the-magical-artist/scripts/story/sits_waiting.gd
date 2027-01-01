extends StoryScene
## Um chefe sentado no lugar dele, antes da luta: quem chega fala com alguém que está ali. Ele só some quando o de verdade se levanta. passo: {quem, x, z, clip}
func _cena(p: Dictionary) -> void:
	var e := BigBoss.new(); e.tipo = p.quem; Game.nivel.add_child(e); e.global_position = Vector3(p.x, chao(p.x), p.get("z", 0.0)); e.set_physics_process(false); e.set_process(false)
	e.lado = -1.0; e.rotation.y = -deg_to_rad(48.0); e.param("solto", 0.0); e.toca(p.get("clip", "senta"), 0.0); _espera_o_outro(e, m)

static func _espera_o_outro(e: BigBoss, mm: MissionManager) -> void:
	while is_instance_valid(e) and is_instance_valid(mm) and not is_instance_valid(mm.chefe_e): await e.get_tree().process_frame
	if is_instance_valid(e): e.queue_free()
