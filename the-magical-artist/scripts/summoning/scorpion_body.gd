extends Node3D
## O corpo do Escorpião de Tinta. Com assets/creatures/escorpiao.glb, usa o modelo e os movimentos dele (parado, anda, pinca, ferrao); sem ele, um corpo de reserva feito de sólidos.
## O nariz aponta para +Z. `ponta()` é o ferrão.

const ARQ := "res://assets/creatures/escorpiao.glb"
const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const DURA := {"pinca": 0.50, "ferrao": 0.62}
var mats: Array[ShaderMaterial] = []
var ap: AnimationPlayer
var skel: Skeleton3D
var esc := 1.0
var _nome := "parado"
var _vel := 1.0
var _t := 0.0
var _u := 9.0                                  # segundos do golpe de agora
var _base: Node3D
var _garras: Array[Node3D] = []
var _pernas: Array[Node3D] = []
var _cauda: Array[Node3D] = []
var _bico: Node3D

func _init(escala := 1.0) -> void:
	esc = escala
	if ResourceLoader.exists(ARQ): _do_arquivo()
	else: _reserva()

func _do_arquivo() -> void:
	var o: Node3D = (load(ARQ) as PackedScene).instantiate(); add_child(o); o.scale = Vector3.ONE * esc; ap = o.find_children("*", "AnimationPlayer", true, false)[0]; skel = o.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.14
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "corre"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load(ARQ.replace(".glb", "_cor.png")), 2.2); m.set_surface_override_material(s, mt); mats.append(mt)
	if ResourceLoader.exists(ARQ.replace(".glb", "_sombra.glb")): ShadowKit.bicho(o, ARQ.trim_suffix(".glb"), mats[-1])

func _reserva() -> void:
	_base = Node3D.new(); add_child(_base); _base.scale = Vector3.ONE * esc; _base.add_child(FORMAS.peca("esc_corpo", mats, 2.2))
	for l: float in [1.0, -1.0]:
		var g := FORMAS.peca("esc_pinca", mats, 2.2); g.position = Vector3(0.18 * l, 0.27, 0.34); g.scale.x = l; _base.add_child(g); _garras.append(g); var p := FORMAS.peca("esc_pernas", mats, 1.8); p.scale.x = l; _base.add_child(p); _pernas.append(p)
	var pai: Node3D = _base
	for k in 6: var g := FORMAS.peca("esc_gomo" if k < 5 else "esc_ferrao", mats, 2.0); g.position = Vector3(0, 0.33, -0.46) if k == 0 else Vector3(0, 0.205, 0); pai.add_child(g); _cauda.append(g); pai = g
	_bico = Node3D.new(); _bico.position = Vector3(0, 0.42, 0.13); pai.add_child(_bico)

func toca(nome: String, fade := 0.14, vel := 1.0, de_novo := false) -> void:
	_vel = vel; if nome != _nome or de_novo: _nome = nome; _u = 0.0
	if ap == null: return
	var n := nome if ap.has_animation(nome) else "parado"; if ap.current_animation == n and not de_novo: ap.speed_scale = vel; return
	if de_novo: ap.stop(true)
	ap.play(n, fade); ap.speed_scale = vel

func ponta() -> Vector3:
	if _bico: return _bico.global_position
	var i := -1; for n in ["ferrao_ponta", "ferrao", "cauda_6", "cauda_5"]: i = skel.find_bone(n) if i < 0 else i
	return skel.global_transform * skel.get_bone_global_pose(i).origin if i >= 0 else global_position + global_basis.z * 0.8 * esc + Vector3(0, 0.8 * esc, 0)

func _process(dt: float) -> void:
	if ap: return
	_t += dt * (_vel if _nome == "anda" else 1.0); _u += dt * _vel; var anda := 1.0 if _nome == "anda" else 0.0
	_base.position.y = 0.02 * sin(_t * (18.0 if anda else 2.2)) * (1.0 + anda); for k in 2: var s := sin(_t * 15.0 + PI * k) * anda; _pernas[k].rotation = Vector3(0.10 * s, 0.20 * s, 0.05 * cos(_t * 15.0 + PI * k) * anda)
	var p := clampf(_u / float(DURA.pinca), 0.0, 1.0) if _nome == "pinca" else 1.0; var bote := sin(PI * smoothstep(0.10, 0.75, p)); for k in 2: var l := 1.0 if k == 0 else -1.0; _garras[k].rotation = Vector3(-0.10 + 0.08 * sin(_t * 2.0 + k), (0.30 * sin(p * TAU) - 0.42 * bote) * l, 0.0); _garras[k].position.z = 0.34 + 0.22 * bote
	var f := clampf(_u / float(DURA.ferrao), 0.0, 1.0) if _nome == "ferrao" else 1.0; var arma := smoothstep(0.0, 0.30, f) * (1.0 - smoothstep(0.34, 0.48, f)); var crava := smoothstep(0.34, 0.48, f) * (1.0 - smoothstep(0.62, 1.0, f))
	for k in 6: _cauda[k].rotation.x = [-0.95, 0.40, 0.55, 0.58, 0.55, 0.50][k] + 0.03 * sin(_t * 2.0 + k * 0.6) - 0.16 * arma + ([0.95, 0.30, 0.02, -0.18, -0.25, 0.10][k] as float) * crava
	_base.rotation.x = 0.10 * crava - 0.08 * arma
