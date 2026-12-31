class_name HeroBody
extends Node3D
## Corpo de quem o jogador comanda (o Sakray; no capítulo 16, a mãe dele, sobre o mesmo esqueleto e com os mesmos movimentos): modelo, movimentos, cabelo e capa com inércia, expressão do rosto, pena e livro.
## Quem manda nele é o PlayerController (ou uma cena da história).

const SAKRAY := "res://assets/characters/sakray/sakray.glb"
## Quem mais pode vestir este corpo. "molas": as cadeias de osso que ela tem. "tam": altura em relação à dele. "recorte": a luz da beirada (o avental é claro demais para a de sempre).
const OUTROS := {"mae": {"base": "res://assets/characters/mae/mae", "molas": ["hair_top", "lock_R", "lock_L", "hair_C1", "tail_1"], "tam": 0.93, "recorte": 0.35}}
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
var peso: RefCounted = preload("res://scripts/player/body_weight.gd").new()      # inclinação, pouso e fôlego
var segura := Callable()                       # montado: quem carrega o Sakray põe as mãos dele no lugar (JaguarMount)
var olhar := Vector3.INF               # ponto do mundo para onde a cabeça se vira
var pincel := Vector3.INF              # ponto do mundo que a mão direita persegue enquanto ele pinta
var pincel_meio := Vector3.INF         # centro da pintura: o braço exagera o caminho em volta dele, como um maestro
var _molas: Array[SpringChain] = []
var _corpo: Array = []
var _mat_rosto: ShaderMaterial
var canhoto := false                   # golpe espelhado: a pena passa para a outra mão
var _enc_pena: Transform3D
var _enc_pena_e: Transform3D
var _palma_l := Vector3.ZERO
var _palma_r := Vector3.ZERO
var _h_r := -1
var _h_l := -1
var _h_c := -1
var _mat_corpo: ShaderMaterial
var _ossos_olhar := PackedInt32Array()
var _q_olhar := Vector2.ZERO
var _braco := PackedInt32Array()       # braço, antebraço e mão da direita
var _tronco := PackedInt32Array()
var _w_pincel := 0.0
var _p_pincel := Vector3.ZERO
var _v_pincel := Vector3.ZERO
var _pisca := 2.0
var _rosto := "normal"
var _sopro := Vector3.ZERO             # rajada que passa pelo cabelo e pela capa
var _costas := 1.0
var _livro_v := Vector3.ZERO
var _livro_p := Vector3.INF
var _tempo := 0.0

static func modelo() -> Node3D:
	var f: Dictionary = OUTROS.get(Game.quem, {}); var o: Node3D = (load(f.base + ".glb" if f.has("base") else SAKRAY) as PackedScene).instantiate(); o.scale = Vector3.ONE * float(f.get("tam", 1.0)); return o

## Os movimentos são sempre os do Sakray: quem não os traz no arquivo toma emprestado (os ossos têm os mesmos nomes e a mesma ordem).
func _movimentos(o: Node3D) -> void:
	var de := o; if not PoseMixer._guardados.has("sakray") and Game.quem != "heroi": de = (load(SAKRAY) as PackedScene).instantiate()
	var l := de.find_children("*", "AnimationPlayer", true, false); mix = PoseMixer.new(skel, l[0] if not l.is_empty() else null, "sakray"); if de != o: de.free()
	for a in o.find_children("*", "AnimationPlayer", true, false): a.queue_free()

func _ready() -> void:
	var ele := Game.quem == "heroi"; var pasta: String = "res://assets/characters/sakray/sakray" if ele else OUTROS[Game.quem].base; var o := modelo(); add_child(o); skel = o.find_children("*", "Skeleton3D", true, false)[0]
	_movimentos(o); if not mix.clips.has("frear"): mix.ensina(JSON.parse_string(FileAccess.get_file_as_string("res://data/sakray_gestos.json")))
	mix.tocar(mix.base, "loco", 0.001)
	var cor: Texture2D = load(pasta + "_cor.png"); var ros: Texture2D = load(pasta + "_rosto.png"); _h_c = skel.find_bone("head")
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 2.0
		for s in m.mesh.get_surface_count():
			var nome := m.mesh.surface_get_material(s).resource_name; var mt := InkMaterials.toon(cor if nome == "corpo" else ros, 1.6); m.set_surface_override_material(s, mt); mats.append(mt); (mt.next_pass as ShaderMaterial).set_shader_parameter("cor_da_peca", 0.5)
			if not ele: mt.set_shader_parameter("recorte", OUTROS[Game.quem].recorte); mt.set_shader_parameter("rim", Color(0.75, 0.85, 1.0, 0.14))
			if nome == "corpo": _mat_corpo = mt; mt.set_shader_parameter("mapa", load(pasta + "_mapa.png"))
			if nome == "rosto": _mat_rosto = mt
	ShadowKit.corpo(o, pasta)
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/sakray_molas.json"))
	for c: Dictionary in d.cadeias: if ele or c.ossos[0] in OUTROS[Game.quem].molas: _molas.append(SpringChain.new(skel, c.ossos, c.pontas, c.rigidez, c.arrasto, c.gravidade, c.raio))
	for c: Array in d.corpo: _corpo.append([skel.find_bone(c[0]), Vector3(c[1][0], c[1][1], c[1][2]), float(c[2])])
	var e: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/sakray_encaixes.json"))
	_enc_pena = Transform3D(Basis(Quaternion(e.pena.quat[0], e.pena.quat[1], e.pena.quat[2], e.pena.quat[3])), Vector3(e.pena.pos[0], e.pena.pos[1], e.pena.pos[2]))
	_enc_pena_e = Transform3D(Basis(Quaternion(e.pena.quat[0], -e.pena.quat[1], -e.pena.quat[2], e.pena.quat[3])), Vector3(-e.pena.pos[0], e.pena.pos[1], e.pena.pos[2]))
	_palma_l = Vector3(e.palma_L.pos[0], e.palma_L.pos[1], e.palma_L.pos[2]); _palma_r = Vector3(e.palma_R.pos[0], e.palma_R.pos[1], e.palma_R.pos[2])
	_h_r = skel.find_bone("hand_R"); _h_l = skel.find_bone("hand_L"); _ossos_olhar = [skel.find_bone("neck"), skel.find_bone("head")]
	_braco = [skel.find_bone("arm_R"), skel.find_bone("fore_R"), _h_r]; _tronco = [skel.find_bone("spine"), skel.find_bone("chest")]
	var tx: Texture2D = load("res://assets/weapons/objetos_cor.png")
	pena = _objeto("res://assets/weapons/pena.glb", tx); livro = BookBody.new(); add_child(livro); livro.top_level = true

func _objeto(arq: String, tx: Texture2D) -> Node3D:
	var n: Node3D = (load(arq) as PackedScene).instantiate(); add_child(n); n.top_level = true; n.visible = false
	for m in InkMaterials.malhas(n): m.set_surface_override_material(0, InkMaterials.toon(tx, 2.0)); m.extra_cull_margin = 1.0
	return n

# ---------------------------------------------------------------- comandos
func base(nome: String, fade := 0.15, vel := 1.0, ini := 0.0) -> void:
	if nome.begins_with("pinta"): _troca_mao(false)
	if mix.base.nome != nome or not (nome == "loco" or mix.base.clip.get("ciclo", false)): mix.tocar(mix.base, nome, fade, vel, ini)

## `espelhado`: o mesmo gesto com os lados trocados (ataques para a esquerda).
func gesto(nome: String, fade := 0.08, vel := 1.0, espelhado := false) -> void:
	if espelhado and mix.clips.has(nome + "_e"): nome += "_e"
	_troca_mao(nome.ends_with("_e"))
	if mix.cima.nome != nome or mix.alvo_cima == 0.0 or not mix.cima.clip.get("ciclo", false):
		if mix.peso_cima < 0.02: mix.cima.pose.assign(mix.base.pose); mix.cima.quadril = mix.base.quadril
		mix.tocar(mix.cima, nome, fade, vel)
	mix.alvo_cima = 1.0

func solta_gesto() -> void: mix.alvo_cima = 0.0

func _troca_mao(e: bool) -> void:
	if e != canhoto: canhoto = e; pena_visivel = minf(pena_visivel, 0.2)

func rosto(nome: String) -> void: _rosto = nome

func parametro(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func mao(lado := "R") -> Vector3:
	return skel.global_transform * (skel.get_bone_global_pose(_h_r if lado == "R" else _h_l) * (_palma_r if lado == "R" else _palma_l))

func ponta_da_pena() -> Vector3: return (skel.global_transform * _mao_da_pena()).origin

func _mao_da_pena() -> Transform3D: return skel.get_bone_global_pose(_h_l) * _enc_pena_e if canhoto else skel.get_bone_global_pose(_h_r) * _enc_pena

func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin

## Uma rajada de vento (impactos, portais).
func sopra(v: Vector3) -> void: _sopro = v

func reinicia_molas() -> void:
	for m in _molas: m.reinicia()
	peso.reinicia()
	_livro_p = Vector3.INF

# ---------------------------------------------------------------- quadro a quadro
func _process(dt: float) -> void:
	dt = minf(dt, 0.05)
	if dt <= 0.0: return
	_tempo += dt; _olha(dt); _inclina(dt); mix.atualiza(dt); peso.passa(dt, self, skel, not segura.is_valid() and _w_pincel <= 0.0); _pincela(); if segura.is_valid(): segura.call()
	var mundo := skel.global_transform; var esc := PackedVector3Array(); var rs := PackedFloat32Array()
	for c: Array in _corpo: esc.append(mundo * (skel.get_bone_global_pose(c[0]) * (c[1] as Vector3))); rs.append(float(c[2]) * global_transform.basis.get_scale().x)
	_costas = lerpf(_costas, 1.0 if global_transform.basis.z.x >= 0.0 else -1.0, 1.0 - exp(-dt * 6.0))                      # o vento sempre chega de frente: a capa voa para trás dele, nunca por cima do braço
	_sopro = _sopro.lerp(Vector3.ZERO, 1.0 - exp(-dt * 2.6)); var v := _sopro + (vento + Vector3(1.1 * (1.0 - _costas), 0, 0)) * (0.7 + 0.3 * sin(_tempo * 2.1) + 0.2 * sin(_tempo * 5.3)); var n := 2 if dt > 0.024 else 1
	for i in n:
		for m in _molas: m.passo(dt / n, mundo, v, esc, rs)
	_piscar(dt); _pena_e_livro(dt)
	var cb := mundo * (skel.get_bone_global_pose(_h_c) * Vector3(-0.012, 0.165, -0.006)); _mat_corpo.set_shader_parameter("cabeca", Vector4(cb.x, cb.y, cb.z, 0.15 * global_transform.basis.get_scale().x))      # o anel de luz do cabelo

func _olha(dt: float) -> void:
	var alvo := Vector2.ZERO
	if olhar.is_finite():
		var l := global_transform.affine_inverse() * olhar - Vector3(0, 1.45, 0); alvo = Vector2(clampf(atan2(l.x, maxf(l.z, 0.05)), -1.0, 1.0), clampf(-atan2(l.y, Vector2(l.x, l.z).length()), -0.6, 0.5))
	else:                                                                    # sem alvo, o rosto busca um pouco a câmera, para se ver o olho dele mesmo de lado
		var g := wrapf(global_rotation.y, -PI, PI); alvo.x = -signf(g) * clampf((absf(g) - 0.55) * 0.55, 0.0, 0.34) * smoothstep(2.4, 1.7, absf(g))
	_q_olhar = _q_olhar.lerp(alvo, 1.0 - exp(-dt * 7.0))
	for i in 2: mix.extra[_ossos_olhar[i]] = Quaternion.from_euler(Vector3(_q_olhar.y, _q_olhar.x, 0) * (0.4 if i == 0 else 0.55))

# ---------------------------------------------------------------- o braço que pinta: o corpo se vira, o ombro aponta e a pena mira onde a tinta corre
func _inclina(dt: float) -> void:
	_w_pincel = move_toward(_w_pincel, 1.0 if pincel.is_finite() else 0.0, dt * 3.0)
	if _w_pincel <= 0.0:
		for b in _tronco: mix.extra.erase(b)
		_v_pincel = Vector3.ZERO; return
	if pincel.is_finite():
		if _w_pincel < 0.05 and _v_pincel == Vector3.ZERO: _p_pincel = pincel
		var k := 2 if dt > 0.02 else 1
		for i in k: _v_pincel += ((pincel - _p_pincel) * 150.0 - _v_pincel * 19.0) * dt / k; _p_pincel += _v_pincel * dt / k
	var l := global_transform.affine_inverse() * _largo(1.7) - Vector3(0, 1.05, 0); var w := _w_pincel * _w_pincel * (3.0 - 2.0 * _w_pincel); var y := clampf(atan2(l.x, maxf(l.z, 0.4)), -0.8, 0.8); var x := clampf(-atan2(l.y, Vector2(l.x, l.z).length()), -0.8, 0.5)
	mix.extra[_tronco[0]] = Quaternion.from_euler(Vector3(x * 0.20, y * 0.28, -y * 0.16) * w); mix.extra[_tronco[1]] = Quaternion.from_euler(Vector3(x * 0.26, y * 0.34, -y * 0.12) * w)

func _largo(ganho: float) -> Vector3: return pincel_meio + (_p_pincel - pincel_meio) * ganho if pincel_meio.is_finite() else _p_pincel

func _gira(osso_: int, de: Vector3, para: Vector3, peso := 1.0, maximo := PI) -> void:
	if de.length_squared() < 1e-8 or para.length_squared() < 1e-8: return
	var a := de.normalized(); var b := para.normalized(); if a.dot(b) > 0.99999 or a.dot(b) < -0.999: return
	var q := Quaternion(a, b); q = Quaternion.IDENTITY.slerp(q, minf(peso, maximo / maxf(q.get_angle(), 0.001)))
	var g := skel.get_bone_global_pose(osso_).basis.get_rotation_quaternion(); var pai := skel.get_bone_global_pose(skel.get_bone_parent(osso_)).basis.get_rotation_quaternion(); skel.set_bone_pose_rotation(osso_, (pai.inverse() * q * g).normalized())

func _pincela() -> void:
	if _w_pincel <= 0.0: return
	var w := _w_pincel * _w_pincel * (3.0 - 2.0 * _w_pincel); var inv := skel.global_transform.affine_inverse(); var alvo := inv * _p_pincel; var longe := inv * _largo(2.3)
	var a := skel.get_bone_global_pose(_braco[0]).origin; var b := skel.get_bone_global_pose(_braco[1]).origin; var c := skel.get_bone_global_pose(_braco[2]).origin; var l1 := a.distance_to(b); var l2 := b.distance_to(c)
	var dir := (longe - a).normalized(); var m := c.lerp(a + dir * (l1 + l2) * (0.84 + 0.12 * clampf(dir.y + 0.2, -0.5, 1.0)), w); var d := clampf(a.distance_to(m), absf(l1 - l2) + 0.01, l1 + l2 - 0.002); var u := (m - a).normalized(); m = a + u * d
	var cosa := clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0); var polo := (b - a).normalized().lerp(Vector3(-0.75, -1.0, -0.25).normalized(), w); polo = (polo - u * polo.dot(u)).normalized(); var cot := a + u * l1 * cosa + polo * l1 * sqrt(1.0 - cosa * cosa)
	_gira(_braco[0], b - a, cot - a); b = skel.get_bone_global_pose(_braco[1]).origin; c = skel.get_bone_global_pose(_braco[2]).origin; _gira(_braco[1], c - b, m - b)
	var h := skel.get_bone_global_pose(_braco[2]); _gira(_braco[2], h.basis * _enc_pena.origin, alvo - h.origin, w * 0.9, 1.1)

func _piscar(dt: float) -> void:
	_pisca -= dt
	if _pisca < -0.11: _pisca = randf_range(1.8, 5.0)
	_mat_rosto.set_shader_parameter("uv_off", ROSTOS["fechado" if _rosto == "normal" and _pisca < 0.0 else _rosto])

func _pena_e_livro(dt: float) -> void:
	pena_visivel = move_toward(pena_visivel, alvo_pena, dt * 6.0); pena.visible = pena_visivel > 0.01
	if pena.visible: pena.global_transform = skel.global_transform * _mao_da_pena() * Transform3D(Basis().scaled(Vector3.ONE * (0.05 + 0.95 * pena_visivel)))
	if livro.visivel < 0.01 and livro.alvo == 0.0: _livro_p = Vector3.INF; return
	# o livro flutua sobre a palma (ou à frente dele, no golpe especial), com um pequeno atraso
	var alvo := livro_solto if livro_solto.is_finite() else mao("L") + Vector3(0, 0.075, 0) + global_basis.z * 0.03
	alvo.y += 0.012 * sin(_tempo * 2.4)
	if not _livro_p.is_finite(): _livro_p = alvo; _livro_v = Vector3.ZERO
	_livro_v += ((alvo - _livro_p) * 260.0 - _livro_v * 24.0) * dt; _livro_p += _livro_v * dt
	var ab := livro.visivel * livro.visivel * (3.0 - 2.0 * livro.visivel); var b := global_basis.orthonormalized() * Basis.from_euler(Vector3(deg_to_rad(-30.0 + 4.0 * sin(_tempo * 1.7)), 0.0, deg_to_rad(5.0 * sin(_tempo * 1.3))))
	livro.global_transform = Transform3D(b.scaled(Vector3.ONE * (0.25 + 0.75 * ab) * livro.tamanho), _livro_p)
