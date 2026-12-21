extends Node3D
## RPG Arcano — versão Godot. Monta o mundo, o mago, a câmera, as magias, os bonecos, as missões e o HUD,
## e trata entrada (teclado, mouse, controle e toque), estados (tela inicial / jogando), linhagem,
## grimório, nível, dano, derrota e renascimento.

var mundo: Mundo
var jogador: Jogador
var camera: CameraJogo
var magias: Magias
var hud: Hud
var numeros: NumerosDano
var visual: VisualRPGArcano
var missoes: Missoes
## O que o mago já aprendeu: fusões feitas, reações do mundo e crônicas das missões.
var grimorio := {"fusoes": {}, "reacoes": [], "cronicas": []}
var _dedos := {}
var jogando := false
var _arrasto := {}
var _espera_renascer := 0.0


func _ready() -> void:
	visual = VisualRPGArcano.new()
	visual.name = "Visual"
	visual.profundidade_de_campo = false  # em 3ª pessoa o desfoque atrapalha a leitura do mapa
	add_child(visual)
	_alinhar_sol()
	mundo = Mundo.new()
	mundo.name = "Mundo"
	add_child(mundo)
	mundo.carregar()
	jogador = Jogador.new()
	jogador.name = "Jogador"
	jogador.mundo = mundo
	add_child(jogador)
	var sp: Dictionary = mundo.info["spawn"]
	jogador.posicionar(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	jogador.nivel_subiu.connect(_nivel_subiu)
	jogador.derrotado.connect(_derrotado)
	camera = CameraJogo.new()
	camera.mundo = mundo
	camera.alvo = jogador
	add_child(camera)
	camera.iniciar(jogador.global_position, jogador.yaw)
	magias = Magias.new()
	magias.mundo = mundo
	magias.jogador = jogador
	magias.camera = camera
	add_child(magias)
	for b in mundo.info["bonecos"]:
		var bo := Boneco.new()
		add_child(bo)
		bo.global_position = Vector3(b["x"], b["y"], b["z"])
		bo.rotation.y = b["rot_y"]
		magias.bonecos.append(bo)
		magias.alvos.append(bo)
	magias.acertou.connect(_acertou)
	magias.dano_proprio.connect(func(n: int, de: Vector3): dano_no_jogador(n, de))
	magias.fusao.connect(_fusao)
	magias.curou.connect(_curar)
	missoes = Missoes.new()
	missoes.name = "Missoes"
	missoes.mundo = mundo
	missoes.jogador = jogador
	missoes.magias = magias
	missoes.visual = visual
	add_child(missoes)
	missoes.montar()
	numeros = NumerosDano.new()
	add_child(numeros)
	_particulas_ambiente()
	hud = Hud.new()
	add_child(hud)
	hud.montar(mundo.info)
	hud.jogar.connect(comecar)
	hud.magia_clicada.connect(lancar)
	hud.grimorio_pedido.connect(alternar_grimorio)
	missoes.mudou.connect(func(): hud.atualizar_missoes(missoes.lista))
	missoes.aviso.connect(func(t: String, c: Color): hud.aviso(t, c))
	missoes.descoberta.connect(_descoberta)
	missoes.concluida.connect(_missao_concluida)
	hud.atualizar_missoes(missoes.lista)


func _alinhar_sol() -> void:
	var sol := visual.get_node_or_null("SolEstilizado") as DirectionalLight3D
	if sol:
		var d: Array = [0.617, 0.669, 0.411]
		var dir := Vector3(d[0], d[1], d[2]).normalized()
		sol.global_transform = Transform3D(Basis.looking_at(-dir, Vector3.UP), Vector3.ZERO)


## Vagalumes e poeira de luz em volta do jogador.
func _particulas_ambiente() -> void:
	var p := magias._particulas(90, [Color("fff2b0"), Color("d8ffb0"), Color.WHITE], 0.06, 4.0)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(24, 1.5, 24)
	p.direction = Vector3.UP
	p.spread = 60
	p.initial_velocity_min = 0.1
	p.initial_velocity_max = 0.3
	p.gravity = Vector3.ZERO
	# perto da câmera os vagalumes viravam manchas brancas grandes: somem abaixo de 6 m e ficam mais discretos
	var m := (p.material_override as StandardMaterial3D).duplicate() as StandardMaterial3D
	m.distance_fade_mode = BaseMaterial3D.DISTANCE_FADE_PIXEL_ALPHA
	m.distance_fade_min_distance = 3.0
	m.distance_fade_max_distance = 8.0
	m.albedo_color = Color(1, 1, 1, 0.55)
	p.material_override = m
	p.emitting = true
	jogador.add_child(p)
	p.position = Vector3(0, 1.8, 0)


## Sela as afinidades e começa (para testes e atalhos).
func escolher_linhagem(a: String, b: String) -> void:
	hud.escolhidos = [a, b]
	hud._atualizar_escolha()
	comecar()


func comecar() -> void:
	if jogando:
		return
	if hud.escolhidos.size() != 2:
		hud.lin_titulo.text = "Escolha duas afinidades para começar"
		return
	magias.definir_elementos(hud.escolhidos[0], hud.escolhidos[1])
	hud.definir_magias(magias.dados)
	hud.linhagem_escolhida(magias.linhagem)
	jogando = true
	hud.anunciar("O Véu reconhece a sua linhagem", "Linhagem " + Hud._de(magias.linhagem["nome"]), 3.2)
	_atualizar_grimorio(false)
	camera.vitrine = false
	camera.yaw = jogador.yaw + PI
	hud.comecar()


func lancar(i: int) -> void:
	if not jogando:
		return
	var s := magias.lancar(i)
	if not s.is_empty():
		hud.mostrar_magia(s, i)


func _acertou(b: Boneco, dano: int, crit: bool, s: Dictionary) -> void:
	numeros.mostrar(b.global_position + Vector3(0, 2.4, 0), str(dano) + ("!" if crit else ""), s["cor"], crit)
	jogador.ganhar_xp(ceili(dano / 2.0))


func _curar(n: int) -> void:
	jogador.hp = minf(100.0, jogador.hp + n)
	numeros.mostrar(jogador.global_position + Vector3(0, 2.2, 0), "+%d" % n, Color("7fe05a"))


func _fusao(chave: String, ordem: Array) -> void:
	var L: Dictionary = Magias.LINHAGENS[chave]
	var k := "%s>%s" % ordem
	if grimorio["fusoes"].has(k):
		hud.aviso("Fusão: " + str(L["hab"]), L["cor"])
		return
	grimorio["fusoes"][k] = true
	hud.anunciar("Fusão descoberta! %s → %s" % [Magias.ELEMENTOS[ordem[0]]["elemento"], Magias.ELEMENTOS[ordem[1]]["elemento"]], str(L["hab"]), 2.6)
	jogador.ganhar_xp(15)
	_atualizar_grimorio(false)


func _descoberta(_chave: String, titulo: String, texto: String) -> void:
	grimorio["reacoes"].append([titulo, texto])
	hud.aviso("Grimório: " + titulo, Color("e8d6a0"))
	_atualizar_grimorio(false)


func _missao_concluida(m: Dictionary) -> void:
	hud.anunciar("Missão concluída", str(m["titulo"]), 3.0)
	grimorio["cronicas"].append([m["titulo"], m["lore"]])
	jogador.ganhar_xp(60)
	magias.efeito_nivel(jogador.global_position)
	_atualizar_grimorio(false)


func alternar_grimorio() -> void:
	if not jogando:
		return
	if hud.grimorio.visible:
		hud.grimorio.visible = false
	else:
		_atualizar_grimorio(true)


func _atualizar_grimorio(abrir: bool) -> void:
	if magias.dados.is_empty():
		return
	var L: Dictionary = magias.linhagem
	var a: Dictionary = Magias.ELEMENTOS[magias.elementos[0]]
	var b: Dictionary = Magias.ELEMENTOS[magias.elementos[1]]
	var t := "[b][color=#ffe08a]Linhagem %s[/color][/b]   [color=#aab3e8]%s + %s[/color]\n%s\n\n" % [Hud._de(L["nome"]), a["elemento"], b["elemento"], L["desc"]]
	t += "[b]Magias[/b]\n"
	for i in magias.dados.size():
		var s: Dictionary = magias.dados[i]
		t += "  [color=#%s]%d · %s[/color]   custo %d · recarga %.1f s\n" % [(s["cor"] as Color).lightened(0.2).to_html(false), i + 1, s["nome"], s["custo"], s["cd"]]
	t += "\n[b]Fusões[/b]   [color=#aab3e8]lance um elemento e o outro em até 1,5 s[/color]\n"
	for ordem in [[a, b], [b, a]]:
		var k := "%s>%s" % [ordem[0]["el"], ordem[1]["el"]]
		if grimorio["fusoes"].has(k):
			t += "  [color=#ffe08a]%s → %s[/color]: %s no ponto de impacto\n" % [ordem[0]["elemento"], ordem[1]["elemento"], L["hab"]]
		else:
			t += "  [color=#6a6a8a]%s → %s: ???[/color]\n" % [ordem[0]["elemento"], ordem[1]["elemento"]]
	t += "\n[b]O que o mundo ensinou[/b]\n"
	if grimorio["reacoes"].is_empty():
		t += "  [color=#6a6a8a]Nada ainda. Experimente os elementos nas missões.[/color]\n"
	for r in grimorio["reacoes"]:
		t += "  [color=#e8d6a0]%s[/color] — %s\n" % r
	t += "\n[b]Crônicas[/b]\n"
	if grimorio["cronicas"].is_empty():
		t += "  [color=#6a6a8a]Complete missões para ouvir as histórias da vila.[/color]\n"
	for c in grimorio["cronicas"]:
		t += "  [color=#b9a0ff]%s[/color] — %s\n" % c
	t += "\n[b]Outras linhagens[/b]\n  "
	var outras: Array = []
	for k in Magias.LINHAGENS:
		if k != magias.chave_linhagem:
			var els: Array = Array(k.split("+"))
			outras.append("[color=#6a6a8a]??? (%s + %s)[/color]" % [Magias.ELEMENTOS[els[0]]["elemento"], Magias.ELEMENTOS[els[1]]["elemento"]])
	t += " · ".join(outras)
	hud.mostrar_grimorio(t, abrir or hud.grimorio.visible)


func _nivel_subiu(n: int) -> void:
	hud.anunciar("Subiu de nível!", "Nível %d" % n, 2.2)
	magias.efeito_nivel(jogador.global_position)


## Ponto de integração para inimigos e armadilhas.
func dano_no_jogador(n: int, de: Vector3) -> void:
	if not jogando:
		return
	if not jogador.receber_dano(n, de, magias.escudo_ativo()):
		magias.absorver()
		return
	if jogador.cd_dano > 0.45:  # dano aplicado agora
		numeros.mostrar(jogador.global_position + Vector3(0, 2.2, 0), "-%d" % n, Color("ff4a4a"))
		hud.ferido()
		camera.tremor = maxf(camera.tremor, 0.3)


func _derrotado() -> void:
	hud.derrota(true)
	_espera_renascer = 3.6


func _renascer() -> void:
	var sp: Dictionary = mundo.info["spawn"]
	jogador.renascer(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	hud.derrota(false)
	magias.efeito_renascer(jogador.global_position)


# ------------------------------------------------------------ entrada
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_1, KEY_2, KEY_3, KEY_4:
				lancar(e.physical_keycode - KEY_1)
			KEY_ENTER, KEY_KP_ENTER:
				comecar()
			KEY_P:
				hud.alternar_desempenho()
			KEY_G:
				alternar_grimorio()
			KEY_ESCAPE:
				hud.grimorio.visible = false
			KEY_SPACE:
				if jogando:
					jogador.pular()
	elif e is InputEventMouse and e.device == -1:
		return  # clique emulado a partir do toque: o toque é tratado em _input
	elif e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT:
			if e.pressed:
				_arrasto = {"pos": e.position, "mov": 0.0}
			elif not _arrasto.is_empty():
				if _arrasto["mov"] < 6:
					lancar(0)
				_arrasto = {}
		elif e.pressed and jogando and e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			camera.zoom(-1.0 if e.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0)
	elif e is InputEventMouseMotion and not _arrasto.is_empty():
		_arrasto["mov"] += absf(e.relative.x) + absf(e.relative.y)
		if jogando:
			camera.girar(e.relative.x, e.relative.y)


## Toque (celular): joystick à esquerda, arrastar à direita gira a câmera, botões de magia/pulo/grimório.
func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		hud.ativar_toque()
		if not jogando:
			return  # na tela inicial os botões recebem o clique emulado
		var tela := get_viewport().get_visible_rect().size
		if e.pressed:
			var acao := hud.acao_toque(e.position)
			if acao != "":
				_dedos[e.index] = "botao"
				_acao_toque(acao)
			elif e.position.x < tela.x * 0.42 and not hud.toque.ativo:
				_dedos[e.index] = "joy"
				hud.toque.ativo = true
				hud.toque.base = e.position
				hud.toque.dedo = e.position
			else:
				_dedos[e.index] = "cam"
		else:
			if _dedos.get(e.index, "") == "joy":
				hud.toque.ativo = false
			_dedos.erase(e.index)
	elif e is InputEventScreenDrag:
		match _dedos.get(e.index, ""):
			"joy":
				hud.toque.dedo = e.position
				var d: Vector2 = e.position - hud.toque.base
				if d.length() > ControlesToque.RAIO * 1.4:  # o joystick acompanha o dedo
					hud.toque.base = e.position - d.normalized() * ControlesToque.RAIO * 1.4
			"cam":
				camera.girar(e.relative.x * 1.25, e.relative.y * 1.0)


func _acao_toque(acao: String) -> void:
	match acao:
		"pular":
			jogador.pular()
		"grimorio":
			if not hud.grimorio.visible:
				alternar_grimorio()
		"fechar_grimorio":
			hud.grimorio.visible = false
		_:
			if acao.begins_with("m"):
				lancar(int(acao.substr(1)))


func _process(dt: float) -> void:
	var x := 0.0
	var y := 0.0
	if jogando:
		if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP): y += 1
		if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN): y -= 1
		if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT): x -= 1
		if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT): x += 1
		if Input.is_physical_key_pressed(KEY_Q): camera.yaw += dt * 2
		if Input.is_physical_key_pressed(KEY_E): camera.yaw -= dt * 2
		# controle (gamepad), se houver
		var eixo := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), -Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
		if eixo.length() > 0.2:
			x += eixo.x
			y += eixo.y
		var jv: Vector2 = hud.toque.vetor()
		if jv.length() > 0.12:
			x += jv.x
			y -= jv.y
	jogador.entrada = Vector2(x, y).limit_length(1.0)
	jogador.correndo = Input.is_physical_key_pressed(KEY_SHIFT) or hud.toque.vetor().length() > 0.92
	if _espera_renascer > 0:
		_espera_renascer -= dt
		if _espera_renascer <= 0:
			_renascer()
	hud.atualizar(jogador, magias.dados, camera.yaw, dt)
