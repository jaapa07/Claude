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
## Pontos do modelo (tools/rig_mago.py mostra os valores): centro do orbe e palma da mão esquerda.
const ORBE := Vector3(-0.69, 1.965, 0.013)
const MAO := Vector3(0.598, 1.304, 0.404)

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
var t_dano := 0.0
var queda := 0.0
var cair := 0.0
var mats: Array[ShaderMaterial] = []
var esqueleto: Skeleton3D
var brilho_orbe: MeshInstance3D
var mat_orbe: StandardMaterial3D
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
	modelo = (load("res://assets/kit/mago.glb") as PackedScene).instantiate()
	add_child(modelo)
	esqueleto = modelo.find_children("*", "Skeleton3D", true, false)[0]
	# cada osso tem um nó "marionete": a animação gira o nó e _process copia para o osso
	for k in esqueleto.get_bone_count():
		var no := Node3D.new()
		modelo.add_child(no)
		p[esqueleto.get_bone_name(k)] = no
	for ponta in [["Orbe", "Cajado", ORBE], ["Aura", "BracoE", MAO]]:
		var osso := esqueleto.find_bone(ponta[1])
		var preso := BoneAttachment3D.new()
		preso.bone_name = ponta[1]
		esqueleto.add_child(preso)
		var no := Node3D.new()
		preso.add_child(no)
		no.position = ponta[2] - esqueleto.get_bone_global_rest(osso).origin
		p[ponta[0]] = no
	mats = Materiais.converter(modelo, true, true)
	for m in mats:
		m.set_shader_parameter("forca_rim", 0.2)
		if m.next_pass:
			(m.next_pass as ShaderMaterial).set_shader_parameter("espessura", 0.011)
	# o rosto fica sempre legível: não escurece na sombra da aba do chapéu
	for mi in modelo.find_children("*", "MeshInstance3D", true, false):
		for i in (mi as MeshInstance3D).mesh.get_surface_count():
			if mi.mesh.surface_get_material(i).resource_name == "mago_rosto":
				var m: ShaderMaterial = mi.get_surface_override_material(i)
				m.set_shader_parameter("sombra_minima", 0.55)
				m.set_shader_parameter("brilho_proprio", 0.08)
				m.set_shader_parameter("cor", Color(0.82, 0.76, 0.74))
				m.set_shader_parameter("forca_rim", 0.0)
				m.next_pass = null
	for mi in modelo.find_children("*", "MeshInstance3D", true, false):
		(mi as MeshInstance3D).extra_cull_margin = 1.0
	# brilho do orbe do cajado
	brilho_orbe = MeshInstance3D.new()
	var bola := SphereMesh.new()
	bola.radius = 0.085
	bola.height = 0.17
	bola.radial_segments = 12
	bola.rings = 6
	brilho_orbe.mesh = bola
	mat_orbe = StandardMaterial3D.new()
	mat_orbe.albedo_color = Color("5fe6ff")
	mat_orbe.emission_enabled = true
	mat_orbe.emission = Color("35c8ff")
	brilho_orbe.material_override = mat_orbe
	brilho_orbe.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	p["Orbe"].add_child(brilho_orbe)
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


## Poses do mago. O modelo nasce de braço esquerdo estendido e pernas afastadas; os ângulos partem dessa pose:
## braço esquerdo +x abaixa a mão; braço do cajado -z levanta, +y leva para a frente.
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
	var l0 := s * 0.62 * a
	var l1 := -s * 0.62 * a
	var eX := lerpf(0.75 + sin(t * 2.2) * 0.03, 0.9 - s * 0.45, a)  # braço esquerdo
	var eY := 0.12
	var dY := s * 0.28 * a  # braço do cajado
	var dZ := 0.12 + sin(t * 2.2) * 0.02
	var torcao := s * 0.07 * a
	var incl := a * (0.2 if correndo else 0.09)
	var cajado_x := 0.0
	if ar:
		l0 = -0.55
		l1 = 0.35
		eX = 0.1
		dZ = -0.25
	match tipo:
		"orb":  # ergue o cajado e aponta o orbe
			dZ = lerpf(dZ, -0.45, cst)
			dY = lerpf(dY, 0.75, cst)
			cajado_x = 0.5 * cst
		"ice":
			dY = lerpf(dY, 1.0, cst)
			dZ = lerpf(dZ, -0.15, cst)
			cajado_x = 0.95 * cst
			incl += 0.12 * cst
		"fire":  # lança com a mão livre
			eX = lerpf(eX, -0.25, cst)
			eY = lerpf(eY, -0.3, cst)
			dY = lerpf(dY, -0.25, cst)
			torcao = -0.3 * cst
		"shield":  # cajado para o alto
			dZ = lerpf(dZ, -0.95, cst)
			dY = lerpf(dY, 0.35, cst)
			eX = lerpf(eX, -0.5, cst)
			eY = lerpf(eY, 0.35, cst)
	if esquiva_t > 0:
		incl = 0.7
		eX = 1.3
		dY = -0.45
		l0 = 0.6
		l1 = -0.45
	# dano e derrota
	t_dano = maxf(0, t_dano - dt)
	var hk := sin(clampf(t_dano / 0.45, 0, 1) * PI)
	incl -= 0.4 * hk
	eX -= 0.5 * hk
	dY -= 0.35 * hk
	torcao += 0.25 * hk
	cair = _d(cair, queda, 4.5 if queda > 0 else 2.5, dt)
	if cair > 0.001:
		incl = lerpf(incl, -1.42, cair)
		eX = lerpf(eX, -0.9, cair)
		eY = lerpf(eY, 0.5, cair)
		dY = lerpf(dY, 0.0, cair)
		dZ = lerpf(dZ, -0.3, cair)
		l0 = lerpf(l0, 0.2, cair)
		l1 = lerpf(l1, -0.1, cair)
	var corpo: Node3D = p["Corpo"]
	var bE: Node3D = p["BracoE"]
	var bD: Node3D = p["BracoD"]
	p["PernaE"].rotation.x = _d(p["PernaE"].rotation.x, l0, 18, dt)
	p["PernaD"].rotation.x = _d(p["PernaD"].rotation.x, l1, 18, dt)
	bE.rotation.x = _d(bE.rotation.x, eX, 18, dt)
	bE.rotation.y = _d(bE.rotation.y, eY, 14, dt)
	bD.rotation.y = _d(bD.rotation.y, dY, 18, dt)
	bD.rotation.z = _d(bD.rotation.z, dZ, 18, dt)
	# o cajado fica quase em pé, seja qual for o braço
	p["Cajado"].basis = bD.basis.inverse() * Basis.from_euler(Vector3(cajado_x - corpo.rotation.x * 0.6 * (1 - cair), dY * 0.5, 0))
	achatar = maxf(0, achatar - dt * 5)
	var sq := sin(achatar * PI) * 0.12
	corpo.scale = Vector3(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5)
	corpo.position.y = (absf(c) * 0.06 * a + sin(t * 2.2) * 0.006 * (1 - a)) * (1 - cair) + cair * 0.35
	corpo.rotation.x = _d(corpo.rotation.x, incl - (0.05 * cst if tipo != "" else 0.0), 6 if queda > 0 else 12, dt)
	corpo.rotation.z = s * 0.035 * a
	corpo.rotation.y = _d(corpo.rotation.y, torcao, 10, dt)
	p["Cabeca"].rotation.x = -corpo.rotation.x * 0.6 * (1 - cair) + sin(t * 1.3) * 0.02
	p["Cabeca"].rotation.y = sin(t * 0.7) * 0.08 * (1 - a) - corpo.rotation.y * 0.5
	p["Cabeca"].rotation.z = sin(t * 1.7) * 0.012 + s * 0.02 * a
	# capa: levanta para trás com a velocidade e ondula na barra
	var sw := clampf(speed / 8.0, 0, 1) + (0.4 if ar else 0.0)
	p["Capa"].rotation.x = (0.05 + sw * 0.3 + sin(t * (4 + sw * 6)) * 0.03 * (1 + sw)) * (1 - cair)
	p["Capa"].rotation.z = sin(t * 1.6) * 0.02 - s * 0.04 * a
	p["CapaBarra"].rotation.x = (sw * 0.25 + sin(t * (4 + sw * 6) - 1.1) * (0.06 + 0.08 * sw)) * (1 - cair)
	p["CapaBarra"].rotation.z = sin(t * (2.3 + sw * 3) - 0.7) * 0.04
	for k in esqueleto.get_bone_count():
		var no: Node3D = p[esqueleto.get_bone_name(k)]
		esqueleto.set_bone_pose_rotation(k, no.quaternion)
		if k == 0:
			esqueleto.set_bone_pose_position(k, esqueleto.get_bone_rest(k).origin + no.position)
			esqueleto.set_bone_pose_scale(k, no.scale)
	var pulso := 1 + sin(t * 4) * 0.15 + cst * 1.6
	luz_orbe.light_energy = 1.2 * pulso
	mat_orbe.emission_energy_multiplier = 1.1 * pulso
	brilho_orbe.scale = Vector3.ONE * (1.0 + 0.06 * sin(t * 4) + 0.35 * cst)
	# brilho vermelho de dano
	var vermelho := Color(1, 0.16, 0.16) * (hk * 0.35)
	for m in mats:
		m.set_shader_parameter("realce", vermelho)
