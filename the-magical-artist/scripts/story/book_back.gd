extends StoryScene
## Ela devolve o livro (capítulo 20). passo: {quem, antes: falas, volta: falas, depois: falas}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var c := j.corpo; var lado := signf(v.global_position.x - j.global_position.x); if lado == 0.0: lado = 1.0
	v.segue(0.0); v._para(); var aqui := Vector3(v.global_position.x - 1.5 * lado, v.global_position.y, v.global_position.z + 0.4); await j.vai_para(aqui, 2.6); j.vira(v.global_position); v.lado = -lado; v.olha(j.global_position); cam.cena((v.global_position + aqui) * 0.5 + Vector3(0, 1.6, 4.4), (v.global_position + aqui) * 0.5 + Vector3(0, 1.15, 0), 1.0, 38.0); await falas(p.antes); hud.cala()
	v.gesto("aponta"); var de := v.centro() + Vector3(-0.3 * lado, 0.2, 0.3); fx.clarao(de, 2.2, 0.5, 1.0, 1.2); Sound.toca("livro"); fx.flui(de, func() -> Vector3: return c.mao("L"), 6, 0.9, "luz", 0.14, 0.8); await espera(0.7)
	Game.sem_livro = false; c.livro.visible = true; c.alvo_livro = 1.0; c.livro.alvo_luz = 1.8; c.livro.folheia("", 6, 0.9); Sound.toca("completo"); fx.clarao(c.mao("L") + Vector3(0, 0.2, 0.2), 3.0, 0.6, 1.2, 1.4); cam.treme(0.2); Game.mudou.emit(); await falas(p.volta); hud.cala()
	c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; await falas(p.get("depois", [])); hud.cala()
