class_name HeroBody
extends Node3D
## Corpo do Sakray: modelo, movimentos, cabelo e capa com inércia, expressão do rosto, pena e livro.
## Quem manda nele é o PlayerController (ou uma cena da história).

const MODELO := preload("res://assets/characters/sakray/sakray.glb")
const ROSTOS := {"normal": Vector2.ZERO, "fechado": Vector2(0.25, 0), "grito": Vector2(0.5, 0)}

var skel: Skeleton3D
var mix: PoseMixer
var vento := Vector3.ZERO
var mats: Array[ShaderMaterial] = []
var pena: Node3D
var livro: BookBody
var pena_visivel := 0.0
var alvo_pena := 0.0
var alvo_livro := 0.0:
	set(v): alvo_livro = v; if livro: livro.alvo = v
var livro_solto := Vector3.INF           # posição livre do livro (golpe especial); INF = sobre a palma
var olhar := Vector3.INF               # ponto do mundo para onde a cabeça se vira
var _molas: Array[SpringChain] = []
var _corpo: Array = []
var _mat_rosto: ShaderMaterial
var _enc_pena: Transform3D
var _palma_l := Vector3.ZERO
var _palma_r := Vector3.ZERO
var _h_r := -1
var _h_l := -1
var _ossos_olhar := PackedInt32Array()
var _q_olhar := Vector2.ZERO
var _pisca := 2.0
var _rosto := "normal"
var _livro_v := Vector3.ZERO
var _livro_p := Vector3.INF
var _tempo := 0.0

func _ready() -> void:
	var o: Node3D = MODELO.instantiate(); add_child(o); skel = o.find_children("*", "Skeleton3D", true, false)[0]; var ap: AnimationPlayer = o.find_children("*", "AnimationPlayer", true, false)[0]
	mix = PoseMixer.new(skel, ap, "sakray"); ap.queue_free(); mix.tocar(mix.base, "loco", 0.001)
	var cor: Texture2D = load("res://assets/characters/sakray/sakray_cor.png"); var ros: Texture2D = load("res://assets/characters/sakray/sakray_rosto.png")
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 2.0
		for s in m.mesh.get_surface_count():
			var nome := m.mesh.surface_get_material(s).resource_name; var mt := InkMaterials.toon(cor if nome == "corpo" else ros); m.set_surface_override_material(s, mt); mats.append(mt)
			if nome == "rosto": _mat_rosto = mt
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/sakray_molas.json"))
	for c: Dictionary in d.cadeias: _molas.append(SpringChain.new(skel, c.ossos, c.pontas, c.rigidez, c.arrasto, c.gravidade, c.raio))
	for c: Array in d.corpo: _corpo.append([skel.find_bone(c[0]), Vector3(c[1][0], c[1][1], c[1][2]), float(c[2])])
	var e: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/sakray_encaixes.json"))
	_enc_pena = Transform3D(Basis(Quaternion(e.pena.quat[0], e.pena.quat[1], e.pena.quat[2], e.pena.quat[3])), Vector3(e.pena.pos[0], e.pena.pos[1], e.pena.pos[2]))
	_palma_l = Vector3(e.palma_L.pos[0], e.palma_L.pos[1], e.palma_L.pos[2]); _palma_r = Vector3(e.palma_R.pos[0], e.palma_R.pos[1], e.palma_R.pos[2])
	_h_r = skel.find_bone("hand_R"); _h_l = skel.find_bone("hand_L"); _ossos_olhar = [skel.find_bone("neck"), skel.find_bone("head")]
	var tx: Texture2D = load("res://assets/weapons/objetos_cor.png")
	pena = _objeto("res://assets/weapons/pena.glb", tx); livro = BookBody.new(); add_child(livro); livro.top_level = true

func _objeto(arq: String, tx: Texture2D) -> Node3D:
	var n: Node3D = (load(arq) as PackedScene).instantiate(); add_child(n); n.top_level = true; n.visible = false
	for m in InkMaterials.malhas(n): m.set_surface_override_material(0, InkMaterials.toon(tx, 2.0)); m.extra_cull_margin = 1.0
	return n

# ---------------------------------------------------------------- comandos
func base(nome: String, fade := 0.15, vel := 1.0, ini := 0.0) -> void:
	if mix.base.nome != nome or not (nome == "loco" or mix.base.clip.get("ciclo", false)): mix.tocar(mix.base, nome, fade, vel, ini)

func gesto(nome: String, fade := 0.08, vel := 1.0) -> void:
	if mix.cima.nome != nome or mix.alvo_cima == 0.0 or not mix.cima.clip.get("ciclo", false):
		if mix.peso_cima < 0.02: mix.cima.pose.assign(mix.base.pose); mix.cima.quadril = mix.base.quadril
		mix.tocar(mix.cima, nome, fade, vel)
	mix.alvo_cima = 1.0

func solta_gesto() -> void: mix.alvo_cima = 0.0

func rosto(nome: String) -> void: _rosto = nome

func parametro(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func mao(lado := "R") -> Vector3:
	return skel.global_transform * (skel.get_bone_global_pose(_h_r if lado == "R" else _h_l) * (_palma_r if lado == "R" else _palma_l))

func ponta_da_pena() -> Vector3: return skel.global_transform * (skel.get_bone_global_pose(_h_r) * _enc_pena).origin

func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin

func reinicia_molas() -> void:
	for m in _molas: m.reinicia()
	_livro_p = Vector3.INF

# ---------------------------------------------------------------- quadro a quadro
func _process(dt: float) -> void:
	dt = minf(dt, 0.05)
	if dt <= 0.0: return
	_tempo += dt; _olha(dt); mix.atualiza(dt)
	var mundo := skel.global_transform; var esc := PackedVector3Array(); var rs := PackedFloat32Array()
	for c: Array in _corpo: esc.append(mundo * (skel.get_bone_global_pose(c[0]) * (c[1] as Vector3))); rs.append(float(c[2]) * global_transform.basis.get_scale().x)
	var v := vento * (0.7 + 0.3 * sin(_tempo * 2.1) + 0.2 * sin(_tempo * 5.3)); var n := 2 if dt > 0.024 else 1
	for i in n:
		for m in _molas: m.passo(dt / n, mundo, v, esc, rs)
	_piscar(dt); _pena_e_livro(dt)

func _olha(dt: float) -> void:
	var alvo := Vector2.ZERO
	if olhar.is_finite():
		var l := global_transform.affine_inverse() * olhar - Vector3(0, 1.45, 0); alvo = Vector2(clampf(atan2(l.x, maxf(l.z, 0.05)), -1.0, 1.0), clampf(-atan2(l.y, Vector2(l.x, l.z).length()), -0.6, 0.5))
	_q_olhar = _q_olhar.lerp(alvo, 1.0 - exp(-dt * 7.0))
	for i in 2: mix.extra[_ossos_olhar[i]] = Quaternion.from_euler(Vector3(_q_olhar.y, _q_olhar.x, 0) * (0.4 if i == 0 else 0.55))

func _piscar(dt: float) -> void:
	_pisca -= dt
	if _pisca < -0.11: _pisca = randf_range(1.8, 5.0)
	_mat_rosto.set_shader_parameter("uv_off", ROSTOS["fechado" if _rosto == "normal" and _pisca < 0.0 else _rosto])

func _pena_e_livro(dt: float) -> void:
	pena_visivel = move_toward(pena_visivel, alvo_pena, dt * 6.0); pena.visible = pena_visivel > 0.01
	if pena.visible: pena.global_transform = skel.global_transform * skel.get_bone_global_pose(_h_r) * _enc_pena * Transform3D(Basis().scaled(Vector3.ONE * (0.05 + 0.95 * pena_visivel)))
	if livro.visivel < 0.01 and livro.alvo == 0.0: _livro_p = Vector3.INF; return
	# o livro flutua sobre a palma (ou à frente dele, no golpe especial), com um pequeno atraso
	var alvo := livro_solto if livro_solto.is_finite() else mao("L") + Vector3(0, 0.075, 0) + global_basis.z * 0.03
	alvo.y += 0.012 * sin(_tempo * 2.4)
	if not _livro_p.is_finite(): _livro_p = alvo; _livro_v = Vector3.ZERO
	_livro_v += ((alvo - _livro_p) * 260.0 - _livro_v * 24.0) * dt; _livro_p += _livro_v * dt
	var ab := livro.visivel * livro.visivel * (3.0 - 2.0 * livro.visivel); var b := global_basis.orthonormalized() * Basis.from_euler(Vector3(deg_to_rad(-30.0 + 4.0 * sin(_tempo * 1.7)), 0.0, deg_to_rad(5.0 * sin(_tempo * 1.3))))
	livro.global_transform = Transform3D(b.scaled(Vector3.ONE * (0.25 + 0.75 * ab) * livro.tamanho), _livro_p)
