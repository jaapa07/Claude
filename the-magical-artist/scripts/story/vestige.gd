extends StoryScene
## Um vestígio: folha do caderno da mãe, solta pelo caminho.

func _cena(p: Dictionary) -> void:
	var f: Node3D = m.folhas.get(p.id); var alvo := f.global_position if f else j.global_position + Vector3(0.6, 1, 0); var l := signf(alvo.x - j.global_position.x); if l == 0.0: l = 1.0
	m.conversa(alvo, j.centro(), 1.2, 3.4, 0.35, -l * 0.6); j.vira(alvo); j.corpo.olhar = alvo; await espera(0.8); j.corpo.base("pegar", 0.2); await espera(0.55); Sound.toca("papel")
	if f: m.folhas.erase(p.id); fx.clarao(alvo, 1.6, 0.4, 0.9, 1.0); f.queue_free()
	await espera(0.5); j.corpo.base("loco", 0.3); await hud.conquista.carta(p.texto, p.titulo, p.get("nota", ""))
	if p.id not in Game.dados.vestigios: Game.dados.vestigios.append(p.id)
	j.corpo.rosto("fechado"); await espera(0.6); j.corpo.rosto("normal"); await falas(p.get("depois", [])); hud.cala()
