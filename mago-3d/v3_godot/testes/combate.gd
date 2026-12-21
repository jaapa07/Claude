extends SceneTree
## Fotos do combate como o jogador vê (HUD, marcador, magias, chefe, despertar, toque). Precisa de Vulkan.
## Uso: godot --path . --script res://testes/combate.gd -- --quadros=<pasta> --cena=<magia|chefe|menus>
var main: Node
var pasta := ""

func _initialize() -> void:
	var cena := "magia"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--quadros="): pasta = a.split("=")[1]
		if a.begins_with("--cena="): cena = a.split("=")[1]
	main = (load("res://main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	call_deferred("_" + cena)

func _q(nome: String) -> void:
	await process_frame
	root.get_viewport().get_texture().get_image().save_png(pasta + "/" + nome + ".png")
	print("foto ", nome)

func _espera(jogo: float) -> void:
	var t := 0.0
	while t < jogo:
		await process_frame
		t += root.get_process_delta_time()

func _entrar(els: Array, tipo: String, dist: float) -> Inimigo:
	for k in 4: await process_frame
	main.escolher_origem(els[0])
	for e in els.slice(1): main.despertar(e)
	main.inimigos.dano_jogador = func(_n, _d): pass
	var j: Jogador = main.jogador
	var c := Vector3(21, 0, 51)
	j.posicionar(c + Vector3(0, 0, -dist), 0.0)
	main.camera.yaw = PI
	main.camera.cy = PI
	var i: Inimigo = main.inimigos._novo(tipo, Vector3(c.x, main.magias.chao(c.x, c.z), c.z))
	i.d = i.d.duplicate()
	i.d["vel"] = 0.0
	i.hp_max = 4000
	i.hp = 3000
	i.cd_ataque = 99
	i.estado = "cacando"
	main.camera.combate = true
	main.camera.lado = 0.95
	i.visto = true
	await _espera(1.0)
	main.hud._faixa_t = 0.0
	main.hud._aviso_t = 0.0
	return i

func _magia() -> void:
	await _entrar(["fogo", "agua"], "golem", 6.0)
	for par in [[0, "fogo"], [1, "agua"], [3, "bruma"]]:
		main.jogador.mp = 100
		main.jogador.trava = 0
		main.lancar(par[0])
		main.magias._ultimo_el = ""
		await _espera(0.62 if par[0] != 1 else 0.42)
		await _q("m_" + par[1])
		await _espera(0.8)
	quit()

func _chefe() -> void:
	var g := await _entrar(["fogo", "agua", "terra"], "guardiao", 9.0)
	main.inimigos.guardiao = g
	await _q("c_chefe")
	main.jogador.mp = 100
	main.lancar(3)
	await _espera(0.8)
	await _q("c_convergencia")
	quit()

func _menus() -> void:
	for k in 4: await process_frame
	await _q("u_inicio")
	main.escolher_origem("fogo")
	main.jogador.nivel = 3
	main.hud.ativar_toque()
	await _espera(1.2)
	await _q("u_toque")
	main._checar_despertar()
	await _espera(0.3)
	await _q("u_despertar")
	main.hud.fechar_despertar()
	main.hud.opcoes.visible = true
	await _espera(0.2)
	await _q("u_opcoes")
	quit()
