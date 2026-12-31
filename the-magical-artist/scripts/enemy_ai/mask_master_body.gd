class_name MaskMasterBody
extends Node3D
## O corpo do Mestre das Máscaras: o homem das máscaras, crescido (tools/arte/mestre.py). Aqui ficam as peças que aparecem e somem, a cor do humor, a máscara do rosto e o que balança.
## Riso é roxo e abre o leque de máscaras; fúria é a mesma tinta vermelha do berserker e faz das mãos dois pincéis; choro é azul-noite e escorre.

const PASTA := "res://assets/characters/mestre/"
const PECAS := ["corpo", "sombra", "chapeu", "leque", "furia", "choro", "gente", "vulto", "face", "queixo", "torvald", "meia"]
const CABECA := ["gente", "face", "queixo", "torvald", "meia"]      # cabelo e orelhas; o rosto; o que a meia máscara deixa ver; as duas máscaras que são só dele
const HUMOR := ["riso", "furia", "choro"]
const CORES := {"riso": ["0b061c", "3b2479", "a06bff", "8a55f0"], "furia": ["12060a", "5a0d14", "dc1f12", "b0180c"], "choro": ["040818", "122a5c", "5aa6ff", "4a94f0"]}      # fundo, plano, borda, veio
const TAM := 1.5                               # tamanho de chefe
const GENTE := 1.06                            # e quando volta a ser só ele
const LEQUE := [-98.0, -60.0, -21.0, 21.0, 60.0, 98.0]
const CICLOS := ["parado_riso", "parado_furia", "parado_choro", "anda_riso", "anda_furia", "anda_choro", "chovendo", "gente", "parado_gente", "anda_gente", "fala_gente", "treme_gente"]
const JEITO := {"riso": {"abre": 1.0, "deita": 8.0, "curva": 4.0, "bate": 5.0, "ritmo": 2.6}, "furia": {"abre": 0.62, "deita": -14.0, "curva": 13.0, "bate": 2.2, "ritmo": 4.6}, "choro": {"abre": 1.12, "deita": -16.0, "curva": 15.0, "bate": 3.0, "ritmo": 1.1}}

var humor := "riso"
var eco := false                               # cópia do riso: só o vulto e a máscara
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var peca := {}                                 # nome -> MeshInstance3D
var mats: Array[ShaderMaterial] = []
var mat: ShaderMaterial
var mat_gente: ShaderMaterial                  # o rosto de verdade
var propria := "torvald"                      # sem as máscaras da luta: "torvald" (inteira), "torvald_meia" ou "sem" (o rosto)
var alivio := 0.0                              # 0 = cansado, 1 = aliviado; a cena pode mandar nele (alivia)
var olhar := Vector2.ZERO
var _pisca := 2.0
var mascara := {}                              # humor -> MeshInstance3D no rosto
var face: BoneAttachment3D
var leque := 1.0                               # quanto o leque está aberto: 0 = recolhido, 1 = no jeito do humor
var cerda := 0.0                               # quanto as mãos já são pincéis
var veu := 0.0                                 # quanto o chapéu e as mangas escorrem
var racha := 0.0
var fala := 0.0                                # sacode o leque (riso alto, urro)
var _j := {}
var _t := 0.0
var _vel := Vector3.ZERO                       # o que balança segue a velocidade com atraso
var _ant := Vector3.ZERO
var _mao := {}
var _os := {}
var _cai := {}                                 # máscara partida -> segundos
var _de_rest := {}

static var _malhas: Array[ArrayMesh] = []       # as peças, separadas uma vez só para ele e para as cópias

func _init(humor_ := "riso", eco_ := false) -> void:
	eco = eco_; scale = Vector3.ONE * TAM
	modelo = (load(PASTA + "mestre.glb") as PackedScene).instantiate(); add_child(modelo); skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; var mi: MeshInstance3D = InkMaterials.malhas(modelo)[0]; var tex: Texture2D = load(PASTA + "mestre_cor.png")
	mat = _tinta(tex, 2.3)
	if _malhas.is_empty():
		for i in PECAS.size(): var a := ArrayMesh.new(); a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, mi.mesh.surface_get_arrays(i)); _malhas.append(a)
	for i in PECAS.size():
		var n := MeshInstance3D.new(); n.name = PECAS[i]; n.mesh = _malhas[i]; n.skin = mi.skin; n.extra_cull_margin = 3.0; n.material_override = mat; skel.add_child(n); n.skeleton = NodePath(".."); peca[PECAS[i]] = n
	mat_gente = ShaderMaterial.new(); mat_gente.shader = load(PASTA + "gente.gdshader"); mat_gente.set_shader_parameter("tex", load(PASTA + "gente_cor.png")); var og := ShaderMaterial.new(); og.shader = load(PASTA + "contorno.gdshader"); og.set_shader_parameter("largura", 1.9); og.set_shader_parameter("gente", 1.0); mat_gente.next_pass = og; for q: String in CABECA: peca[q].material_override = mat_gente
	mi.visible = false; mats = [mat]
	ap = modelo.find_children("*", "AnimationPlayer", true, false).pop_front()
	if ap:
		ap.playback_default_blend_time = 0.2
		for n: String in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in CICLOS else Animation.LOOP_NONE
	face = BoneAttachment3D.new(); face.bone_name = "rosto"; skel.add_child(face); var l := mascaras()
	for i in 3:
		var n := MeshInstance3D.new(); n.mesh = l[i]; n.extra_cull_margin = 4.0; var m := ShaderMaterial.new(); m.shader = load(PASTA + "rosto.gdshader"); m.set_shader_parameter("tex", tex); m.set_shader_parameter("borda", Color(CORES[HUMOR[i]][2])); n.material_override = m; face.add_child(n); n.scale = Vector3.ONE * 1.30; mascara[HUMOR[i]] = n
	ShadowKit.bicho(modelo, PASTA + "mestre", mat); mi.queue_free(); for q: String in ["chapeu", "leque", "furia"]: peca[q].cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON      # o corpo simples não tem o que aparece e some
	if ap: ap.mixer_applied.connect(_ergue)
	for k in skel.get_bone_count(): _os[skel.get_bone_name(k)] = k; _de_rest[skel.get_bone_name(k)] = skel.get_bone_rest(k)
	_j = (JEITO[humor_] as Dictionary).duplicate(); veste(humor_)

static func _tinta(tex: Texture2D, traco: float) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load(PASTA + "corpo.gdshader"); m.set_shader_parameter("tex", tex); var o := ShaderMaterial.new(); o.shader = load(PASTA + "contorno.gdshader"); o.set_shader_parameter("largura", traco); m.next_pass = o; return m

static func mascaras() -> Array[ArrayMesh]:
	var o := (load(PASTA + "mascaras.glb") as PackedScene).instantiate(); var m: Mesh = InkMaterials.malhas(o)[0].mesh; var l: Array[ArrayMesh] = []
	for s in m.get_surface_count(): var a := ArrayMesh.new(); a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, m.surface_get_arrays(s)); l.append(a)
	o.free(); return l

func param(n: StringName, v: Variant) -> void:
	InkMaterials.ajusta(mat, n, v); if n in [&"some", &"flash"]: param_rosto(n, v); if n in [&"some", &"flash"]: mat_gente.set_shader_parameter(n, v)
func param_rosto(n: StringName, v: Variant) -> void: for k: String in mascara: (mascara[k].material_override as ShaderMaterial).set_shader_parameter(n, v)
static func cores(h: String) -> PackedColorArray: return PackedColorArray(CORES[h].map(func(s: String) -> Color: return Color(s)))

## Já naquele humor, sem passagem.
func veste(h: String) -> void:
	humor = h; param("velho", cores(h)); param("novo", cores(h)); param("troca", 1.0); _j = (JEITO[h] as Dictionary).duplicate(); cerda = 1.0 if h == "furia" else 0.0; veu = 1.0 if h == "choro" else 0.0; poe_mascara(h); _mostra()
## "" = tira a da luta. "torvald", "torvald_meia" e "sem" escolhem o que ele usa quando é só ele (depois de gente()).
func poe_mascara(h: String) -> void:
	if h in ["torvald", "torvald_meia", "sem"]: propria = h; h = ""; _mostra()
	for k: String in mascara: if not _cai.has(k): mascara[k].visible = k == h
## A tinta do humor novo desce do rosto até os pés em `seg` segundos.
func vira(h: String, seg := 0.7) -> void:
	param("velho", cores(humor)); humor = h; param("novo", cores(h)); param("troca", 0.0); var tw := create_tween().set_parallel(); tw.tween_method(func(v: float) -> void: param("troca", v), 0.0, 1.0, seg)
	tw.tween_property(self, "cerda", 1.0 if h == "furia" else 0.0, seg).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(self, "veu", 1.0 if h == "choro" else 0.0, seg * 1.3).set_trans(Tween.TRANS_SINE)
func rachadura(v: float) -> void: racha = v; (mascara[humor].material_override as ShaderMaterial).set_shader_parameter("racha", v)
## A máscara do humor `h` parte ao meio e as metades caem.
func parte(h: String) -> void:
	if _cai.has(h): return
	var m: MeshInstance3D = mascara[h]; m.visible = true; var g := m.global_transform; face.remove_child(m); add_child(m); m.top_level = true; m.global_transform = g; _cai[h] = 0.0; var y := Game.nivel.altura(g.origin.x) if Game.nivel else 0.0; (m.material_override as ShaderMaterial).set_shader_parameter("chao", y)
## Vira cópia do riso, ou deixa de ser: só o vulto e a máscara, igual para ele e para as cópias.
func vulto(sim: bool) -> void:
	eco = sim; param(&"vulto", 0.85 if sim else 0.0); param_rosto(&"vulto", 0.5 if sim else 0.0); if not sim: for k: String in ["corpo", "sombra", "chapeu"]: peca[k].visible = true
	_mostra()
func _mostra() -> void:
	if eco: for k: String in peca: peca[k].visible = k == "vulto"
	if eco: return
	peca.vulto.visible = false; var so: bool = peca.gente.has_meta("fim"); peca.gente.visible = so; peca.face.visible = so and propria == "sem"; peca.queixo.visible = so and propria == "torvald_meia"; peca.torvald.visible = so and propria == "torvald"; peca.meia.visible = so and propria == "torvald_meia"; peca.furia.visible = cerda > 0.02; peca.choro.visible = veu > 0.02; peca.leque.visible = leque > 0.02 and not peca.gente.has_meta("fim")

## Só a pessoa: sem chapéu, com a máscara que é dela (`propria`). Com `escorre`, a tinta e o tamanho de chefe também vão embora.
func gente(escorre := true) -> void:
	if escorre and not peca.gente.has_meta("fim"):
		poe_mascara(""); var tw := create_tween().set_parallel(); tw.tween_method(func(v: float) -> void: param("gente", v), 0.0, 1.0, 1.8); tw.tween_property(self, "veu", 0.0, 0.8); tw.tween_property(self, "cerda", 0.0, 0.8); tw.tween_property(self, "scale", Vector3.ONE * GENTE, 1.6).set_trans(Tween.TRANS_SINE)
	peca.gente.set_meta("fim", true); peca.gente.visible = true; peca.sombra.visible = false; peca.chapeu.visible = false; _mostra()
## O chapéu, solto, para cair no chão.
func chapeu_solto() -> MeshInstance3D:
	var n := MeshInstance3D.new(); var a: Array = (peca.chapeu.mesh as Mesh).surface_get_arrays(0); a[Mesh.ARRAY_BONES] = null; a[Mesh.ARRAY_WEIGHTS] = null; var inv := skel.get_bone_global_rest(_os.chapeu).affine_inverse(); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; for i in v.size(): v[i] = inv * v[i]
	a[Mesh.ARRAY_VERTEX] = v; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); n.mesh = m; n.material_override = mat; get_parent().add_child(n); n.global_transform = skel.global_transform * skel.get_bone_global_pose(_os.chapeu); return n

func toca(nome: String, mistura := 0.2, vel := 1.0) -> void: if ap.has_animation(nome): ap.play(nome, mistura); ap.seek(0.0, false); ap.speed_scale = vel
func rosto() -> Vector3: return face.global_position
func osso(n: String) -> Transform3D: return skel.global_transform * skel.get_bone_global_pose(_os[n])
func mao(l: String) -> Vector3: return osso("hand_" + l).origin
## Ponta das cerdas da mão (ou os dedos, quando não há cerdas).
func ponta(l: String, u := 1.0) -> Vector3: var h := osso("hand_" + l).origin; var c := osso("cerda_%s2" % l); return h.lerp(c.origin + (c.origin - h) * 0.75, u)
func pe(l: String) -> Vector3: return osso("toe_" + l).origin
func triangulos() -> int:
	var n := 0; for k: String in peca: if peca[k].visible: n += (peca[k].mesh as ArrayMesh).surface_get_array_index_len(0) / 3
	for k: String in mascara: if mascara[k].visible: n += (mascara[k].mesh as ArrayMesh).surface_get_array_index_len(0) / 3
	return n

## O rosto solta: sobrancelhas, cantos da boca, olhos marejados.
func alivia(seg := 2.5) -> void: create_tween().tween_property(self, "alivio", 1.0, seg).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
## Com a máscara, quem conta o alívio é a cabeça: o queixo sobe e ela tomba um pouco. Entra por cima do movimento.
func _ergue() -> void:
	if alivio > 0.0: var i: int = _os["head"]; skel.set_bone_pose_rotation(i, skel.get_bone_pose_rotation(i) * Quaternion.from_euler(Vector3(-0.13, 0.0, 0.10) * alivio))
## Pisca devagar, como quem está com sono há anos, e às vezes duas vezes seguidas.
func _rosto_vivo(dt: float) -> void:
	_pisca -= dt; if _pisca < -0.42: _pisca = randf_range(1.8, 4.2) if randf() > 0.25 else 0.10
	var f := smoothstep(0.0, -0.13, _pisca) * (1.0 - smoothstep(-0.20, -0.42, _pisca)); mat_gente.set_shader_parameter("abre", (0.90 + 0.05 * sin(_t * 0.7)) * (1.0 - f)); mat_gente.set_shader_parameter("alivio", alivio); mat_gente.set_shader_parameter("mareja", alivio)
	var b := face.global_basis.orthonormalized(); mat_gente.set_shader_parameter("cab_x", b.x); mat_gente.set_shader_parameter("cab_y", b.y); mat_gente.set_shader_parameter("cab_z", b.z)
	mat_gente.set_shader_parameter("olhar", olhar + Vector2(0.06 * signf(sin(_t * 1.3)), 0.04 * signf(sin(_t * 0.9))))

func _gira(n: String, e: Vector3) -> void: skel.set_bone_pose_rotation(_os[n], (_de_rest[n] as Transform3D).basis.get_rotation_quaternion() * Quaternion.from_euler(e * PI / 180.0))
func _tam(n: String, s: float) -> void: skel.set_bone_pose_scale(_os[n], Vector3.ONE * maxf(s, 0.001))

func _process(dt: float) -> void:
	param("pivo", global_position); param("alto", 2.05 * absf(global_basis.get_scale().y))
	_t += dt; var e: Dictionary = JEITO[humor]; var k := 1.0 - exp(-dt * 3.5); for q: String in _j: _j[q] = lerpf(_j[q], e[q], k)
	var v := (global_position - _ant) / maxf(dt, 0.001) if _t > dt * 1.5 else Vector3.ZERO; _ant = global_position; if v.length() > 20.0: v = Vector3.ZERO
	_vel = _vel.lerp(global_basis.orthonormalized().inverse() * v, 1.0 - exp(-dt * 6.0)); _mostra(); if peca.gente.visible: _rosto_vivo(dt)
	_gira("chapeu", Vector3(-9.0 - 9.0 * veu, 0, 0))      # a aba sobe um pouco: a máscara tem de aparecer
	for h: String in _cai:
		_cai[h] += dt; var mm: ShaderMaterial = mascara[h].material_override; mm.set_shader_parameter("cai", _cai[h])
		if _cai[h] > 2.0: mm.set_shader_parameter("some", minf((_cai[h] - 2.0) * 1.2, 1.0))
	if peca.leque.visible:
		_gira("leque", Vector3(_j.deita - _vel.z * 7.0, clampf(rad_to_deg(angle_difference(osso("caixa").basis.get_euler().y, 0.0)), -80, 80) * 0.90, clampf(_vel.x * 4.0, -20, 20)))              # o leque se vira para a plateia: as caras dele têm de ser vistas
		for i in 6:
			var s := signf(i - 2.5); var f: float = _t * _j.ritmo * (1.0 + fala) - absf(i - 2.5) * 0.55; var b: float = _j.bate * (1.0 + 1.8 * fala); var ab: float = -LEQUE[i] * (_j.abre * leque - 1.0)
			for p in 3: _gira("fita_%d%d" % [i, p], Vector3(-_j.curva * 0.5 + sin(f * 0.8 - p * 0.7) * b * 0.6 - _vel.z * 3.0, 0, (ab if p == 0 else 0.0) - s * _j.curva * (0.25 + 0.4 * p) + sin(f - p * 0.8) * b * (0.6 + 0.4 * p)))
			_tam("fita_%d0" % i, smoothstep(0.0, 1.0, leque))
	for l in ["R", "L"]:
		_tam("cerda_%s1" % l, cerda)
		if cerda > 0.02:                                                               # as cerdas dobram para trás do movimento da mão
			var h := osso("hand_" + l); var d: Vector3 = (h.origin - _mao.get(l, h.origin)) / maxf(dt, 0.001); _mao[l] = h.origin; var a: Vector3 = _mao.get("a" + l, Vector3.ZERO); a = a.lerp(h.basis.orthonormalized().inverse() * d.limit_length(9.0), 1.0 - exp(-dt * 11.0)); _mao["a" + l] = a
			for p in 2: var g := a * (4.0 + 3.0 * p); _gira("cerda_%s%d" % [l, p + 1], Vector3(-g.z, 0, g.x) if p == 0 else Vector3(-g.z, 0, g.x) + Vector3(sin(_t * 3.0) * 3.0, 0, cos(_t * 2.4) * 3.0))
	if veu > 0.02:
		for q: Array in [["F", 0.0], ["T", 1.4], ["R", 2.1], ["L", 3.3]]:
			_tam("veu_" + q[0], veu); var pe_ := osso("chapeu").basis.orthonormalized().inverse() * Vector3.DOWN; var cai := Quaternion(Vector3.DOWN, pe_.normalized()); var bal := Quaternion.from_euler(Vector3(_vel.z * 0.10 + sin(_t * 1.2 + q[1]) * 0.05, 0, -_vel.x * 0.10 + cos(_t * 1.0 + q[1]) * 0.05)); skel.set_bone_pose_rotation(_os["veu_" + q[0]], cai * bal)
