class_name Jogador
extends CharacterBody3D
## Aprendiz Arcano: movimento relativo à câmera, corrida, pulo, colisão (CharacterBody3D),
## animação procedural das partes do modelo (mesmas poses da versão web), vida, mana, nível e derrota.

signal derrotado
signal nivel_subiu(nivel: int)

const ANDAR := 4.4
const CORRER := 8.5
const PULO := 7.0
const GRAVIDADE := 20.0
const ESQUIVA_VEL := 17.0
const ESQUIVA_DUR := 0.26
const ESQUIVA_CD := 1.1

var mundo: Mundo
var yaw := 0.0
var hp := 100.0
var mp := 100.0
var nivel := 1
var xp := 0
var recargas := [0.0, 0.0, 0.0, 0.0, 0.0]
var trava := 0.0  # durante a pose de magia anda mais devagar e não gira
var morto := 0.0
var cd_dano := 0.0
var calmo := 0.0
var correndo := false
## Esquiva: arranco curto em que nada acerta o mago.
var esquiva_t := 0.0
var esquiva_cd := 0.0
var esquiva_dir := Vector3.ZERO
var _pe := 0
var no_ar := false
var entrada := Vector2.ZERO  # x = lado, y = frente (de -1 a 1)
var yaw_camera := 0.0

# ---- animação
var modelo: Node3D
var p := {}  # partes por nome
var fase := 0.0
var conj := {}  # {tipo, t, dur}
var achatar := 0.0
var piscar_t := 2.5
var piscando := 0.0
var t_dano := 0.0
var queda := 0.0
var cair := 0.0
var mats: Array[ShaderMaterial] = []
var mat_rosto: ShaderMaterial
var rosto_aberto: Texture2D
var rosto_piscando: Texture2D
var mat_orbe: BaseMaterial3D
var luz_orbe: OmniLight3D


func _ready() -> void:
	var forma := CapsuleShape3D.new()
	forma.radius = 0.42
	forma.height = 1.5
	var cs := CollisionShape3D.new()
	cs.shape = forma
	cs.position.y = 0.75
	add_child(cs)
	floor_snap_length = 0.6
	floor_max_angle = deg_to_rad(52)
	modelo = (load("res://assets/mundo/mago.glb") as PackedScene).instantiate()
	add_child(modelo)
	for nome in ["Corpo", "PernaE", "PernaD", "BracoE", "BracoD", "Cajado", "Cabeca", "Cabelo", "Chapeu", "Aura", "Anel", "Moldura", "Orbe", "Capa"]:
		p[nome] = modelo.find_child(nome, true, false)
	mats = Materiais.converter(modelo, true, true)
	# rosto: material que tem a textura do rosto (o maior mapa entre os do mago com "face" no nome original)
	for no in modelo.find_children("*", "MeshInstance3D", true, false):
		var mi := no as MeshInstance3D
		for i in mi.mesh.get_surface_count():
			var orig := mi.mesh.surface_get_material(i)
			if orig and orig.resource_name == "mago_face":
				mat_rosto = mi.get_surface_override_material(i) as ShaderMaterial
			if orig and orig.resource_name == "mago_orb":
				mat_orbe = mi.get_active_material(i) as BaseMaterial3D
			if orig and orig.resource_name == "mago_cape":
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	if mat_rosto:
		rosto_aberto = mat_rosto.get_shader_parameter("textura")
		mat_rosto.set_shader_parameter("forca_rim", 0.18)
	rosto_piscando = load("res://assets/texturas/rosto_piscando.png")
	luz_orbe = OmniLight3D.new()
	luz_orbe.light_color = Color("66ccff")
	luz_orbe.light_energy = 1.2
	luz_orbe.omni_range = 6.0
	p["Orbe"].add_child(luz_orbe)


func posicionar(pos: Vector3, angulo: float) -> void:
	global_position = Vector3(pos.x, mundo.altura(pos.x, pos.z) + 0.05, pos.z)
	yaw = angulo
	modelo.rotation.y = yaw
	velocity = Vector3.ZERO


## Ponto de saída das magias: mão esquerda (aura) para fogo, orbe do cajado para as outras.
func origem(tipo: String) -> Vector3:
	return (p["Aura"] if tipo == "fire" else p["Orbe"]).global_position


func iniciar_conjuracao(tipo: String, dur: float) -> void:
	conj = {"tipo": tipo, "t": 0.0, "dur": dur}


func xp_necessario() -> int:
	return 60 + nivel * 40


func ganhar_xp(n: int) -> void:
	xp += n
	while xp >= xp_necessario():
		xp -= xp_necessario()
		nivel += 1
		hp = 100
		mp = 100
		nivel_subiu.emit(nivel)


## Dano no jogador (ponto de integração para inimigos). Devolve false se o escudo absorveu.
func receber_dano(n: int, de: Vector3, escudo_ativo: bool) -> bool:
	if morto > 0 or cd_dano > 0:
		return true
	calmo = 0
	if escudo_ativo:
		return false
	hp = maxf(0, hp - n)
	cd_dano = 0.5
	t_dano = 0.45
	conj = {}
	var dir := global_position - de
	dir.y = 0
	if dir.length() > 0.01:
		velocity += dir.normalized() * 6.0
	velocity.y = maxf(velocity.y, 3.5)
	if hp <= 0:
		morto = 0.001
		queda = 1.0
		derrotado.emit()
	return true


func renascer(pos: Vector3, angulo: float) -> void:
	hp = 100
	mp = 100
	morto = 0
	queda = 0
	posicionar(pos, angulo)


func _physics_process(dt: float) -> void:
	if mundo == null:
		return
	var fwd := Vector3(-sin(yaw_camera), 0, -cos(yaw_camera))
	var dir_d := Vector3(cos(yaw_camera), 0, -sin(yaw_camera))
	var dir := fwd * entrada.y + dir_d * entrada.x
	var mag := minf(1.0, dir.length())
	if mag > 0.05:
		dir = dir.normalized()
	if morto > 0:
		mag = 0
	var vel := (CORRER if correndo else ANDAR) * mag * (0.35 if trava > 0 else 1.0)
	var k := 1.0 - exp(-(12.0 if is_on_floor() else 3.0) * dt)
	velocity.x = lerpf(velocity.x, dir.x * vel, k)
	velocity.z = lerpf(velocity.z, dir.z * vel, k)
	if esquiva_t > 0:
		velocity.x = esquiva_dir.x * ESQUIVA_VEL
		velocity.z = esquiva_dir.z * ESQUIVA_VEL
		mag = 0
	if mag > 0.05 and trava <= 0 and morto <= 0:
		yaw = atan2(dir.x, dir.z)
	modelo.rotation.y = lerp_angle(modelo.rotation.y, yaw, 1.0 - exp(-14 * dt))
	var vy_antes := velocity.y
	if not is_on_floor():
		velocity.y -= GRAVIDADE * dt
	move_and_slide()
	# limite do mapa
	var r := Vector2(global_position.x, global_position.z).length()
	if r > 170:
		global_position.x *= 170 / r
		global_position.z *= 170 / r
	# rede de segurança: nunca abaixo do chão
	var chao := mundo.altura(global_position.x, global_position.z)
	if global_position.y < chao - 0.5:
		global_position.y = chao + 0.05
		velocity.y = 0
	if is_on_floor() and no_ar and vy_antes < -4:
		achatar = clampf(-vy_antes / 12.0, 0, 1)
	no_ar = not is_on_floor()


## Arranco na direção do movimento (ou para onde o mago olha).
func esquivar() -> bool:
	if morto > 0 or esquiva_cd > 0:
		return false
	var dir := Vector3(-sin(yaw_camera), 0, -cos(yaw_camera)) * entrada.y + Vector3(cos(yaw_camera), 0, -sin(yaw_camera)) * entrada.x
	if dir.length() < 0.1:
		dir = Vector3(sin(yaw), 0, cos(yaw))
	esquiva_dir = dir.normalized()
	yaw = atan2(esquiva_dir.x, esquiva_dir.z)
	esquiva_t = ESQUIVA_DUR
	esquiva_cd = ESQUIVA_CD
	trava = 0
	conj = {}
	Som.tocar("esquiva", -2.0)
	return true


## Vale um pouco além do arranco, para o tempo de reação ser justo no celular.
func invulneravel() -> bool:
	return esquiva_cd > ESQUIVA_CD - ESQUIVA_DUR - 0.12


func pular() -> bool:
	if is_on_floor() and morto <= 0:
		Som.tocar("pulo", -4.0)
		velocity.y = PULO
		return true
	return false


func _process(dt: float) -> void:
	mp = minf(100, mp + dt * 7)
	cd_dano -= dt
	calmo += dt
	trava -= dt
	esquiva_t -= dt
	esquiva_cd = maxf(0, esquiva_cd - dt)
	if calmo > 4 and morto <= 0:
		hp = minf(100, hp + dt * 4)
	for i in recargas.size():
		recargas[i] = maxf(0, recargas[i] - dt)
	if morto > 0:
		morto += dt
	_animar(dt, Time.get_ticks_msec() / 1000.0)


func _d(atual: float, alvo: float, taxa: float, dt: float) -> float:
	return lerpf(atual, alvo, 1.0 - exp(-taxa * dt))


## Mesmas poses da versão web (wizard.js → W.update).
func _animar(dt: float, t: float) -> void:
	var speed := Vector2(velocity.x, velocity.z).length()
	var a := clampf(speed / 4.5, 0, 1)
	var ar := not is_on_floor()
	fase += dt * (4.2 + speed * 1.05 if speed > 0.2 else 0.0)
	var s := sin(fase)
	var pe := int(floor(fase / PI))
	if pe != _pe:
		_pe = pe
		if a > 0.3 and not ar and esquiva_t <= 0:
			Som.tocar("passo%d" % (randi() % 3), -13.0 if not correndo else -10.0, 0.12)
	var c := cos(fase)
	var cst := 0.0
	var tipo := ""
	if not conj.is_empty():
		conj["t"] += dt
		var kk: float = conj["t"] / conj["dur"]
		if kk >= 1:
			conj = {}
		else:
			cst = sin(kk * PI)
			tipo = conj["tipo"]
	var l0 := s * 0.75 * a
	var l1 := -s * 0.75 * a
	var aL := -s * 0.5 * a
	var aR := s * 0.22 * a - 0.1 * a
	var zL := 0.22
	var zR := -0.22
	var torcao := 0.0
	var incl := a * (0.22 if correndo else 0.1)
	var cajado_x := 0.0
	if ar:
		l0 = -0.6
		l1 = 0.35
		aL = -0.4
		zL = 0.7
	match tipo:
		"orb":
			aR = lerpf(aR, -1.55, cst)
			cajado_x = 0.35 * cst
		"ice":
			aR = lerpf(aR, -1.25, cst)
			cajado_x = 1.05 * cst
			incl += 0.12 * cst
		"fire":
			aL = lerpf(aL, -1.6, cst)
			aR = lerpf(aR, 0.35, cst)
			torcao = -0.35 * cst
			zL = lerpf(zL, 0.05, cst)
		"shield":
			aR = lerpf(aR, -2.75, cst)
			zL = lerpf(zL, 1.2, cst)
			aL = lerpf(aL, -0.3, cst)
	if esquiva_t > 0:
		incl = 0.75
		aL = 0.9
		aR = 0.7
		zL = 0.5
		l0 = 0.7
		l1 = -0.5
	# dano e derrota
	t_dano = maxf(0, t_dano - dt)
	var hk := sin(clampf(t_dano / 0.45, 0, 1) * PI)
	incl -= 0.42 * hk
	aL -= 0.6 * hk
	aR -= 0.3 * hk
	zL += 0.5 * hk
	torcao += 0.25 * hk
	cair = _d(cair, queda, 4.5 if queda > 0 else 2.5, dt)
	if cair > 0.001:
		incl = lerpf(incl, -1.42, cair)
		aL = lerpf(aL, -2.6, cair)
		aR = lerpf(aR, -2.5, cair)
		zL = lerpf(zL, 0.9, cair)
		zR = lerpf(zR, -0.9, cair)
		l0 = lerpf(l0, 0.35, cair)
		l1 = lerpf(l1, -0.15, cair)
	var corpo: Node3D = p["Corpo"]
	p["PernaE"].rotation.x = _d(p["PernaE"].rotation.x, l0, 18, dt)
	p["PernaD"].rotation.x = _d(p["PernaD"].rotation.x, l1, 18, dt)
	p["BracoE"].rotation.x = _d(p["BracoE"].rotation.x, aL, 16, dt)
	p["BracoD"].rotation.x = _d(p["BracoD"].rotation.x, aR, 20, dt)
	p["BracoE"].rotation.z = _d(p["BracoE"].rotation.z, zL, 10, dt)
	p["BracoD"].rotation.z = _d(p["BracoD"].rotation.z, zR - (0.1 * cst if tipo != "" else 0.0), 10, dt)
	p["Cajado"].rotation.x = -p["BracoD"].rotation.x * 0.88 + cajado_x
	p["Cajado"].rotation.z = -p["BracoD"].rotation.z * 0.9
	achatar = maxf(0, achatar - dt * 5)
	var sq := sin(achatar * PI) * 0.12
	corpo.scale = Vector3(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5)
	corpo.position.y = (absf(c) * 0.07 * a + sin(t * 2.2) * 0.008 * (1 - a)) * (1 - cair) + cair * 0.12
	corpo.rotation.x = _d(corpo.rotation.x, incl - (0.05 * cst if tipo != "" else 0.0), 6 if queda > 0 else 12, dt)
	corpo.rotation.z = s * 0.035 * a
	corpo.rotation.y = _d(corpo.rotation.y, torcao, 10, dt)
	p["Cabeca"].rotation.x = -corpo.rotation.x * 0.6 + sin(t * 1.3) * 0.02
	p["Cabeca"].rotation.y = sin(t * 0.7) * 0.08 * (1 - a) - corpo.rotation.y * 0.5
	p["Cabelo"].rotation.x = sin(fase * 2) * 0.03 * a
	p["Chapeu"].rotation.x = -0.13 + sin(fase * 2) * 0.04 * a - a * 0.06 + (0.1 if ar else 0.0)
	p["Chapeu"].rotation.z = 0.07 + sin(t * 1.7) * 0.02
	p["Aura"].rotation.y += dt * 4
	p["Aura"].rotation.z += dt * 2.5
	p["Moldura"].rotation.y = sin(t * 0.8) * 0.3
	p["Anel"].rotation.y += dt * 2.2
	p["Anel"].rotation.z = sin(t) * 0.4
	var sw := clampf(speed / 8.0, 0, 1) + (0.5 if ar else 0.0)
	p["Capa"].rotation.x = -(0.15 + sw * 0.55) + sin(t * (5 + sw * 6)) * 0.05 * (1 + sw)
	var pulso := 1 + sin(t * 4) * 0.15 + cst * 1.6
	luz_orbe.light_energy = 1.2 * pulso
	if mat_orbe:
		mat_orbe.emission_energy_multiplier = 2.6 * pulso
	# piscar (e olhos fechados ao cair/levar dano)
	piscar_t -= dt
	if piscar_t <= 0:
		piscando = 0.13
		piscar_t = randf_range(2, 6)
	piscando -= dt
	if mat_rosto and rosto_piscando:
		var fechado := piscando > 0 or cair > 0.5 or hk > 0.3
		mat_rosto.set_shader_parameter("textura", rosto_piscando if fechado else rosto_aberto)
	# brilho vermelho de dano
	var vermelho := Color(1, 0.16, 0.16) * (hk * 0.35)
	for m in mats:
		m.set_shader_parameter("realce", vermelho)
