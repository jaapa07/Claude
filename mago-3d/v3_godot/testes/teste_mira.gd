extends SceneTree
## Teste da mira: bicho atacando tem prioridade sobre boneco de treino, toque trava o alvo, parede bloqueia,
## as magias acertam bicho em movimento e as criaturas não se sobrepõem.
## Uso: godot --headless --path . --script res://testes/teste_mira.gd   (com tela: -- --quadros=<pasta>)
var main: Node
var falhas := 0
var pasta := ""


func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="):
			pasta = a.get_slice("=", 1)
	DirAccess.remove_absolute(ProjectSettings.globalize_path("user://rpg_arcano_progresso.json"))
	main = (load("res://main.tscn") as PackedScene).instantiate()
	main.leve = true
	root.add_child(main)
	_rodar.call_deferred()


func _esperar(seg: float) -> void:
	await create_timer(seg).timeout


func _checar(c: bool, m: String) -> void:
	print(("  ok   " if c else "  FALHA ") + m)
	falhas += int(not c)


func _olhar(p: Vector3) -> void:
	var j: Vector3 = main.jogador.global_position
	main.camera.yaw = atan2(-(p.x - j.x), -(p.z - j.z))
	main.camera.cy = main.camera.yaw


func _foto(n: String) -> void:
	if pasta != "":
		await _esperar(0.3)
		root.get_texture().get_image().save_png("%s/%s.png" % [pasta, n])


func _rodar() -> void:
	await _esperar(0.6)
	main.hud.escolher("fogo")
	main.comecar()
	await _esperar(0.5)
	var j: Jogador = main.jogador
	var mg: Magias = main.magias
	var ini: Inimigos = main.inimigos
	# cena do print: bonecos de treino bem na frente, duas Fagulhas atacando mais à direita
	j.posicionar(Vector3(11.0, 0, -8.5), 0)
	var bon: Node3D = mg.bonecos[0]
	_olhar(bon.global_position)
	await _esperar(0.4)
	_checar(mg._mirar() is Boneco, "sem criaturas, mira no boneco de treino")
	var f := Vector3(-sin(main.camera.yaw), 0, -cos(main.camera.yaw))
	var lado := Vector3(-f.z, 0, f.x)
	var a: Inimigo = ini.convocar("fagulha", j.global_position + f * 6.0 + lado * 2.4)
	var b: Inimigo = ini.convocar("fagulha", j.global_position + f * 6.0 + lado * 2.5)
	await _esperar(0.7)
	j.hp = 100
	_checar(mg._mirar() in [a, b], "com Fagulhas atacando, a mira sai do boneco")
	_checar(mg.moldura.visible and mg.moldura.global_position.distance_to(mg._centro(mg._marcado)) < 0.3, "moldura em volta do corpo do bicho")
	main.hud._faixa_t = 0.0
	main.hud.ativar_toque()
	await _foto("mira_1")
	await _esperar(1.0)
	var dd := Vector2(a.global_position.x - b.global_position.x, a.global_position.z - b.global_position.z).length()
	_checar(dd > 1.2, "criaturas não ficam uma dentro da outra (%.1f m)" % dd)
	# toque trava no outro bicho, e a trava continua ao girar a câmera
	var atual := mg._mirar()
	var outro: Inimigo = b if atual == a else a
	var ponto: Vector2 = main.camera.cam.unproject_position(mg._centro(outro))
	main.hud.ativar_toque()
	var t := InputEventScreenTouch.new()
	t.index = 5
	t.position = ponto
	t.pressed = true
	main._input(t)
	t.pressed = false
	main._input(t)
	_checar(mg.alvo_fixo == outro and mg._mirar() == outro, "toque no bicho trava a mira nele")
	main.camera.yaw += 0.7
	_checar(mg._mirar() == outro, "a trava continua ao girar a câmera")
	main.camera.yaw -= 0.7
	await _foto("mira_2")
	# o mesmo com o bicho no lado esquerdo da tela, onde nasce o joystick
	mg.alvo_fixo = null
	var yaw1: float = main.camera.yaw
	_olhar(outro.global_position)
	main.camera.yaw -= 0.4
	main.camera.cy = main.camera.yaw
	await _esperar(0.5)
	t.position = main.camera.cam.unproject_position(mg._centro(outro))
	var esq: bool = t.position.x < root.get_visible_rect().size.x * 0.42
	t.pressed = true
	main._input(t)
	t.pressed = false
	main._input(t)
	_checar(esq and mg.alvo_fixo == outro and not main.hud.toque.ativo, "toque no lado esquerdo também trava (x = %d, alvo %s)" % [t.position.x, mg.alvo_fixo])
	main.camera.yaw = yaw1
	await _esperar(0.3)
	_checar(mg.travar_em(Vector2(-500, -500)) == null and mg.alvo_fixo == outro, "toque no vazio não muda a mira")
	outro.ferir(9999, ["agua"], Vector3.ZERO, 0.0)
	await _esperar(0.3)
	_checar(mg._mirar() != outro, "alvo derrotado solta a trava")
	for i in ini.vivos.duplicate():
		i.ferir(9999, ["agua"], Vector3.ZERO, 0.0)
	# parede entre o mago e o bicho
	_checar(mg._tapado(Vector3(12, 0, -8.5), _alvo_em(Vector3(23, 0, -8.5))), "casa no meio do caminho conta como bloqueio")
	main.elementos = ["fogo", "agua", "terra"]  # subir de nível não abre o Despertar no meio da medição
	# precisão: cada elemento contra bichos em movimento, de perto e de longe
	for el in ["fogo", "agua", "terra", "ar"]:
		mg.definir_elementos([el])
		var acertos := 0
		var perdidos := []
		var tiros := 0
		for tipo in ["silfo", "fagulha", "lobo", "wyvern"]:
			for dist in [1.3, 7.0, 12.0]:
				j.posicionar(Vector3(0, 0, 60), 0)
				_olhar(Vector3(0, 0, 60 + dist))
				var g: Inimigo = ini.convocar(tipo, Vector3(0, 0, 60 + dist))
				await _esperar(0.35)
				j.hp = 100
				j.mp = 100
				j.trava = 0
				for k in j.recargas.size():
					j.recargas[k] = 0
				var hp0 := g.hp
				main.lancar(0)
				tiros += 1
				for k in 30:
					await _esperar(0.05)
					j.hp = 100
					if not is_instance_valid(g) or g.hp < hp0:
						break
				if not is_instance_valid(g) or g.hp < hp0:
					acertos += 1
				else:
					perdidos.append("%s a %.0f m" % [tipo, dist])
				if is_instance_valid(g):
					ini.dispensar([g])
				await _esperar(0.05)
		_checar(acertos >= tiros - 1, "%s acerta bichos em movimento: %d de %d %s" % [el, acertos, tiros, perdidos])
	print("fim: falhas = ", falhas)
	quit(1 if falhas else 0)


func _alvo_em(p: Vector3) -> Node3D:
	var n := Missoes.Alvo.new()
	root.add_child(n)
	n.global_position = p
	return n
