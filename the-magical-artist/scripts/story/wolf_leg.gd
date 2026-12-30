extends StoryScene
## Terminar a pata do lobo: um traço só, do ombro ao chão. Quem a desenhou parou no meio.

func _cena(p: Dictionary) -> void:
	var l := m.bichos.lobo; var x := l.global_position.x; hud.acaba_pressa(); l.luta_junto(false); l.descanso = "caido"; l.corpo.toca("caido", 0.3); l.vira(l.global_position + Vector3(1, 0, 0))
	var lugar := Vector3(x - 1.9, 0, 0.9); lugar.y = chao(lugar.x); cam.cena(Vector3(x - 0.5, chao(x) + 1.7, 6.6), Vector3(x - 0.3, chao(x) + 0.8, 0.0), 1.1, 36.0); await j.vai_para(lugar, 3.4); j.vira(l.centro()); l.olha(j); await falas(p.get("antes", [])); hud.cala()
	l.gesto("levanta"); await espera(1.5); cam.cena(l.ombro() + Vector3(-0.5, 0.25, 4.4), l.ombro() + Vector3(-0.35, -0.45, 0), 0.8, 36.0); await m.get_tree().create_timer(0.85, false).timeout
	var t := l.traco_da_perna(); m.rito.sozinho = Game.auto; m.rito.cores = [Color("2f7bff"), Color("e8fbff")]; await m.rito.conduz("", t.plano, t.linhas, l.perna, 0.6); m.rito.guarda(); m.rito.cores = []; (t.plano as Node).queue_free(); l.perna(1.0)
	Sound.toca("completo"); fx.clarao(l.ombro() + Vector3(0, -0.4, 0.5), 3.4, 0.6, 1.1, 1.4); fx.respingo(l.pata(), Vector3.UP, 5.0, 28, InkFx.AZUL, 0.11, 0.9); fx.onda(l.global_position, 3.6); j.corpo.base("loco", 0.3); cam.cena(Vector3(x - 0.2, chao(x) + 1.7, 7.6), Vector3(x, chao(x) + 1.0, 0.0), 0.9, 38.0); await espera(0.7)
	await l.gesto("uiva"); await falas(p.get("depois", [])); hud.cala()
