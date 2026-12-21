extends Node3D
## RPG Arcano — versão Godot. Monta o mundo, o mago, a câmera, as magias, os bonecos e o HUD,
## e trata entrada, estados (tela inicial / jogando), nível, dano, derrota e renascimento.

var mundo: Mundo
var jogador: Jogador
var camera: CameraJogo
var magias: Magias
var hud: Hud
var numeros: NumerosDano
var visual: VisualRPGArcano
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
	magias.acertou.connect(_acertou)
	magias.dano_proprio.connect(func(n: int, de: Vector3): dano_no_jogador(n, de))
	numeros = NumerosDano.new()
	add_child(numeros)
	_particulas_ambiente()
	hud = Hud.new()
	add_child(hud)
	hud.montar(mundo.info, Magias.DADOS)
	hud.jogar.connect(comecar)
	hud.magia_clicada.connect(lancar)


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


func comecar() -> void:
	if jogando:
		return
	jogando = true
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
			KEY_SPACE:
				if jogando:
					jogador.pular()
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
	jogador.entrada = Vector2(x, y)
	jogador.correndo = Input.is_physical_key_pressed(KEY_SHIFT)
	if _espera_renascer > 0:
		_espera_renascer -= dt
		if _espera_renascer <= 0:
			_renascer()
	hud.atualizar(jogador, Magias.DADOS, camera.yaw, dt)
