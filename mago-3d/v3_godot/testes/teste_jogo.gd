extends SceneTree
## Teste automático: inicia o jogo, anda, pula, lança as 4 magias nos bonecos, sobe de nível,
## leva dano, é derrotado e renasce. Com --quadros=<pasta>, salva capturas (precisa de GPU / Vulkan).
## Uso: godot --headless --script res://testes/teste_jogo.gd

var main: Node
var pasta := ""
var falhas := 0


func _initialize() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="):
			pasta = a.split("=")[1]
	main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	_rodar.call_deferred()


func _esperar(seg: float) -> void:
	var fim := Time.get_ticks_msec() + int(seg * 1000)
	while Time.get_ticks_msec() < fim:
		await process_frame


func _quadro(nome: String) -> void:
	if pasta == "":
		return
	await process_frame
	await process_frame
	root.get_viewport().get_texture().get_image().save_png(pasta + "/" + nome + ".png")
	print("  quadro ", nome)


func _checar(cond: bool, msg: String) -> void:
	print(("  ok   " if cond else "  FALHA ") + msg)
	if not cond:
		falhas += 1


func _rodar() -> void:
	await _esperar(1.0)
	var j: Jogador = main.jogador
	print("mundo: ", main.mundo.info["colisores"].size(), " colisores, ", main.mundo.get_child_count(), " nós; bonecos ", main.magias.bonecos.size())
	_checar(j.is_on_floor() or absf(j.global_position.y - main.mundo.altura(j.global_position.x, j.global_position.z)) < 0.3, "mago no chão ao nascer")
	await _quadro("0_inicio")
	main.comecar()
	await _esperar(1.0)
	await _quadro("1_praca")
	# andar para frente 1,5 s
	var p0 := j.global_position
	j.entrada = Vector2(0, 1)
	main.set_process(false)
	await _esperar(1.5)
	j.entrada = Vector2.ZERO
	main.set_process(true)
	_checar(j.global_position.distance_to(p0) > 3.0, "andou %.1f m" % j.global_position.distance_to(p0))
	# pular
	var ok := j.pular()
	await _esperar(0.25)
	_checar(ok and j.global_position.y > main.mundo.altura(j.global_position.x, j.global_position.z) + 0.5, "pulou")
	await _esperar(1.0)
	# ir até a arena e mirar no boneco
	var b: Boneco = main.magias.bonecos[1]
	var alvo := b.global_position + Vector3(0, 0, 9).rotated(Vector3.UP, b.rotation.y)
	j.posicionar(alvo, 0)
	main.camera.yaw = atan2(-(b.global_position.x - alvo.x), -(b.global_position.z - alvo.z)) + 0.35
	await _esperar(0.8)
	var xp0: int = j.xp + j.nivel * 1000
	for i in 3:
		main.lancar(i)
		await _esperar(0.45)
		await _quadro("2_magia_%d" % i)
		await _esperar(1.2)
	_checar(j.xp + j.nivel * 1000 > xp0, "acertou bonecos (xp %d, nível %d)" % [j.xp, j.nivel])
	main.lancar(3)
	await _esperar(0.6)
	await _quadro("3_escudo")
	_checar(main.magias.escudo_ativo(), "escudo ativo")
	var hp0: float = j.hp
	main.dano_no_jogador(20, j.global_position + Vector3(1, 0, 0))
	_checar(j.hp == hp0, "escudo absorveu o dano")
	main.magias.escudo_t = 0.001
	await _esperar(0.7)
	j.ganhar_xp(400)
	await _esperar(0.4)
	await _quadro("4_nivel")
	_checar(j.nivel >= 3, "subiu para o nível %d" % j.nivel)
	main.dano_no_jogador(30, j.global_position + Vector3(1, 0, 0))
	await _esperar(0.2)
	await _quadro("5_dano")
	_checar(j.hp <= 70, "levou dano (hp %d)" % j.hp)
	j.cd_dano = 0
	main.dano_no_jogador(500, j.global_position + Vector3(1, 0, 0))
	await _esperar(1.5)
	await _quadro("6_derrota")
	_checar(j.morto > 0, "derrotado")
	# espera em tempo de jogo (com GPU lenta, cada quadro avança menos que o relógio)
	var limite := Time.get_ticks_msec() + 20000
	while j.morto > 0 and Time.get_ticks_msec() < limite:
		await process_frame
	await _esperar(0.3)
	_checar(j.morto == 0 and j.hp == 100, "renasceu na praça")
	# subir a escadaria do castelo (estabilidade da colisão em rampa)
	var cast: Dictionary = main.mundo.info["castelo"]
	print("fim: falhas = ", falhas)
	quit(1 if falhas > 0 else 0)
