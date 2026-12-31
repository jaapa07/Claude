class_name MaskMaker
extends Node3D
## O dono da festa. Gentil, devagar, e nunca de rosto descoberto: quando troca de máscara, o chapéu desce sobre o que há embaixo, que é só sombra.
## Corpo e gestos vêm de tools/arte/mascareiro.py. As três máscaras são peças soltas, presas ao rosto ou à mão conforme o instante da troca.
## `toca` tem o mesmo jeito do FestivalBody, para a cena não precisar saber quem é quem.

signal trocou(cara: String)

const PASTA := "res://assets/characters/mascareiro/"
const CARAS := ["riso", "furia", "choro"]
const CICLOS := ["parado", "anda", "fala", "fala2", "oferecendo", "rosto_virado"]
const SEGUE := {"oferece": "oferecendo", "vira_rosto": "rosto_virado", "senta": "parado_s", "levanta": "parado"}      # o que fica depois de um gesto que não volta
const VEL_ANDA := 0.62
## Instantes da troca, em segundos do gesto: pega a nova na caixa, tira a do rosto, põe a nova, guarda a velha.
const TROCA := [0.95, 1.36, 2.02, 2.75]
const BULE := [1.05, 4.22, 2.15, 3.25]          # segura, larga, começa e para de cair o chá

var cara := "riso"
var sentado := false
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mat: ShaderMaterial
var mat_masc: ShaderMaterial                   # o das máscaras: a sombra do chapéu cai mais leve nelas, para o rosto se ler de longe
var _mascaras := {}                            # cara -> MeshInstance3D
var _rosto: BoneAttachment3D
var _mao := {}                                 # "R", "L" -> BoneAttachment3D
var _pega := {}                                # sentado -> [encaixe na direita, encaixe na esquerda]
var _de := "riso"
var _para := "riso"
var _clip := ""
var _olha: Variant = null
var _bule: MeshInstance3D
var _tigela: MeshInstance3D
var _fio: MeshInstance3D
var _bule_solto := Transform3D.IDENTITY

func _init(cara_ := "riso") -> void:
	name = "mascareiro"; modelo = (load(PASTA + "mascareiro.glb") as PackedScene).instantiate(); add_child(modelo); mat = InkMaterials.toon(load(PASTA + "cor.webp"), 1.8); InkMaterials.ajusta(mat, "cor_da_peca", 0.35)
	mat_masc = mat.duplicate(); mat_masc.next_pass = mat.next_pass; mat_masc.set_shader_parameter("shade", Color("d9d2ea")); mat_masc.set_shader_parameter("shade_quente", Color("eedfd8"))
	for m in InkMaterials.malhas(modelo): m.extra_cull_margin = 1.0; m.set_surface_override_material(0, mat)
	ShadowKit.bicho(modelo, PASTA + "mascareiro", mat)
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.3
	for n: String in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n.trim_suffix("_s") in CICLOS else Animation.LOOP_NONE
	_rosto = _prende("rosto"); _mao = {"R": _prende("prop_R"), "L": _prende("prop_L")}; var l := _pecas("mascaras.glb")
	for i in 3: var mi := MeshInstance3D.new(); mi.mesh = l[i]; mi.material_override = mat_masc; mi.extra_cull_margin = 1.0; _mascaras[CARAS[i]] = mi; _rosto.add_child(mi)
	ap.animation_finished.connect(_acabou); cara_ja(cara_); ap.play("parado"); _clip = "parado"

func _prende(osso: String) -> BoneAttachment3D: var b := BoneAttachment3D.new(); b.bone_name = osso; skel.add_child(b); return b

## Cada superfície do arquivo vira uma malha própria.
static func _pecas(arq: String) -> Array[ArrayMesh]:
	var o := (load(PASTA + arq) as PackedScene).instantiate(); var m: Mesh = InkMaterials.malhas(o)[0].mesh; var l: Array[ArrayMesh] = []
	for s in m.get_surface_count(): var a := ArrayMesh.new(); a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, m.surface_get_arrays(s)); l.append(a)
	o.free(); return l

# ---------------------------------------------------------------- gestos
func _nome(n: String) -> String: return n + "_s" if sentado and ap.has_animation(n + "_s") else n

## Toca um gesto pelo nome (o sentado é escolhido sozinho). Os que não são ciclo voltam a "parado" ou ficam na pose, conforme SEGUE.
func toca(nome: String, mistura := 0.3, vel := 1.0) -> void:
	var n := _nome(nome); if not ap.has_animation(n): return
	if _clip.begins_with("troca") and n != _clip and _para != cara: _firma(_para)                      # interrompida no meio: a nova já fica no rosto
	if nome in ["anda", "reverencia", "some", "levanta"]: sentado = false; modelo.position.y = 0.0
	if n != _clip or not ap.is_playing(): ap.play(n, mistura)
	_clip = n; ap.speed_scale = vel

func _acabou(n: StringName) -> void:
	var b := String(n).trim_suffix("_s"); if b == "some": return
	if b == "troca": _firma(_para); _clip = ""
	if b == "senta": sentado = true
	elif b == "levanta": sentado = false
	toca(SEGUE.get(b, "parado").trim_suffix("_s"), 0.35)

## Toca e espera acabar.
func faz(nome: String, mistura := 0.3) -> void: toca(nome, mistura); await get_tree().create_timer(ap.get_animation(_clip).length, false).timeout
func fala(v: bool) -> void:
	if not _clip.trim_suffix("_s") in ["parado", "fala", "fala2"]: return
	if v: _dito = not _dito
	toca(("fala" if _dito else "fala2") if v else "parado")
var _dito := false
## Ergue uma das máscaras na palma, para a luz, e a gira devagar.
func mostra(qual := "") -> void:
	_na_palma(qual if qual != "" else CARAS[(CARAS.find(cara) + 1) % 3]); await faz("mostra"); if _clip.trim_suffix("_s") in ["parado", "mostra"]: _na_palma("")
func reverencia() -> void: await faz("reverencia")
func ri() -> void: await faz("ri")
## Estende a mão com a máscara `qual` ("" = mão vazia, para a cena pôr outra coisa em `mao()`) e fica assim até `recolhe`.
func oferece(qual := "") -> void: _na_palma(qual); await faz("oferece")
func recolhe() -> void: toca("parado", 0.7); _na_palma("")
## Ouviu falar de criança: para, leva a mão ao peito e desvia o rosto. Fica assim até `desvira`.
func vira_rosto() -> void: await faz("vira_rosto", 0.2)
func desvira() -> void: toca("parado", 1.1)
func senta() -> void: await faz("senta")
func levanta() -> void: await faz("levanta")
## Já sentado, sem cena. `almofada` é a altura de onde ele se senta acima do chão (a da casa de chá tem 12 cm).
func sentado_ja(v := true, almofada := 0.12) -> void: sentado = v; modelo.position.y = almofada if v else 0.0; _clip = ""; toca("parado", 0.0)
func serve_cha() -> void:
	if not sentado: sentado_ja()
	_poe_cha(); await faz("serve_cha")
func mao(l := "R") -> Node3D: return _mao[l]
func cabeca() -> Vector3: return _rosto.global_position
func centro() -> Vector3: return global_position + Vector3(0, 0.75 if sentado else 1.15, 0)
func olha(p: Vector3) -> void: _olha = p
func poe(p: Vector3, giro := 0.0) -> void: global_position = p; rotation.y = deg_to_rad(giro); _olha = null

# ---------------------------------------------------------------- máscaras
## Já com aquela máscara, sem gesto.
func cara_ja(c: String) -> void: _de = c; _firma(c)
func _firma(c: String) -> void:
	cara = c; _para = c
	for k: String in _mascaras: _poe_em(_mascaras[k], _rosto, Transform3D.IDENTITY, k == c)
	trocou.emit(c)

func _poe_em(m: MeshInstance3D, onde: Node3D, t: Transform3D, ve: bool) -> void:
	if m.get_parent() != onde: m.get_parent().remove_child(m); onde.add_child(m)
	m.transform = t; m.visible = ve

## A troca com gesto: a direita vai à caixa e traz a nova, a esquerda tira a velha.
func troca(c: String) -> void:
	if c == cara or not c in CARAS: return
	_de = cara; _para = c; _mede(); _clip = ""; await faz("troca", 0.25)

## Os encaixes das duas mãos saem do próprio gesto: no instante em que a mão encosta no rosto, a máscara está nos dois lugares.
func _mede() -> void:
	if _pega.has(sentado): return
	var n := _nome("troca"); var a := ap.get_animation(n); _pega[sentado] = [_pose(a, TROCA[2], "prop_R").affine_inverse() * _pose(a, TROCA[2], "rosto"), _pose(a, TROCA[1], "prop_L").affine_inverse() * _pose(a, TROCA[1], "rosto")]

## Onde está um osso num instante de um gesto, sem mexer no corpo.
func _pose(a: Animation, t: float, osso: String) -> Transform3D:
	var i := skel.find_bone(osso); var o := Transform3D.IDENTITY
	while i >= 0:
		var l := skel.get_bone_rest(i); var p := NodePath(String(ap.get_node(ap.root_node).get_path_to(skel) if ap.is_inside_tree() else _caminho(a)) + ":" + skel.get_bone_name(i)); var r := a.find_track(p, Animation.TYPE_ROTATION_3D); var q := a.find_track(p, Animation.TYPE_POSITION_3D)
		if r >= 0: l.basis = Basis(a.rotation_track_interpolate(r, t))
		if q >= 0: l.origin = a.position_track_interpolate(q, t)
		o = l * o; i = skel.get_bone_parent(i)
	return o
func _caminho(a: Animation) -> String: return String(a.track_get_path(0)).get_slice(":", 0)

## Põe corpo e máscaras no instante `t` de um gesto (a troca chama sozinha a cada quadro; serve também para fotos).
func confere(gesto: String, t: float) -> void:
	if gesto == "troca" and _de != _para:
		_mede(); var e: Array = _pega[sentado]; var v: MeshInstance3D = _mascaras[_de]; var n: MeshInstance3D = _mascaras[_para]
		if t < TROCA[1]: _poe_em(v, _rosto, Transform3D.IDENTITY, true)
		else: _poe_em(v, _mao["L"], e[1], t < TROCA[3])
		if t < TROCA[2]: _poe_em(n, _mao["R"], e[0], t >= TROCA[0])
		else: _poe_em(n, _rosto, Transform3D.IDENTITY, true); cara = _para
	elif gesto == "serve_cha" and _bule: _cha(t)

# ---------------------------------------------------------------- o que ele estende e o chá
func _na_palma(c: String) -> void:
	for k: String in _mascaras: if k != cara: _poe_em(_mascaras[k], _mao["R"], _palma(), k == c)
## Deitada na palma, com o rosto para quem recebe.
func _palma() -> Transform3D: var a := ap.get_animation("oferecendo"); var m := _pose(a, 0.0, "prop_R"); return m.affine_inverse() * Transform3D(Basis.from_euler(Vector3(deg_to_rad(-38), 0, 0)), m.origin + Vector3(0.0, 0.085, 0.045))

func _poe_cha() -> void:
	if _bule: return
	var l := _pecas("cha.glb"); _bule = MeshInstance3D.new(); _bule.mesh = l[0]; _tigela = MeshInstance3D.new(); _tigela.mesh = l[1]; _fio = MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 0.0035; c.bottom_radius = 0.0025; c.height = 1.0; c.radial_segments = 6; c.rings = 0; _fio.mesh = c; var mc := InkMaterials.toon(null, 0.0); mc.set_shader_parameter("tint", Color("b8c46a")); _fio.material_override = mc; _fio.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _fio.visible = false
	for m: MeshInstance3D in [_bule, _tigela]: m.material_override = mat; modelo.add_child(m)
	modelo.add_child(_fio); _bule_solto = Transform3D(Basis.IDENTITY, _pose(ap.get_animation("serve_cha"), BULE[0], "prop_R").origin); _bule.transform = _bule_solto; _tigela.position = Vector3(0.32, _bule_solto.origin.y - 0.088, 0.60)
## Tira o bule e a tigela dele da mesa.
func sem_cha() -> void:
	for m: Node in [_bule, _tigela, _fio]: if m: m.queue_free()
	_bule = null; _tigela = null; _fio = null

func _cha(t: float) -> void:
	var a := ap.get_animation("serve_cha"); var pega := _pose(a, BULE[0], "prop_R").affine_inverse() * _bule_solto; _bule.transform = _pose(a, t, "prop_R") * pega if t > BULE[0] and t < BULE[1] else _bule_solto; _fio.visible = t > BULE[2] and t < BULE[3]
	if _fio.visible: var b := _bule.transform * Vector3(0.262, 0.022, 0.004); var f := _tigela.position + Vector3(0, 0.052, 0); var fim := Vector3(b.x, f.y, b.z); _fio.position = (b + fim) * 0.5; _fio.scale = Vector3(1, maxf(b.y - f.y, 0.01), 1)

# ---------------------------------------------------------------- tinta
func param(nome: StringName, v: Variant) -> void: InkMaterials.ajusta(mat, nome, v); mat_masc.set_shader_parameter(nome, v)
## Abre os braços e se desfaz em tinta. `seg` é o tempo do sumiço inteiro.
func some(seg := 2.2) -> void:
	toca("some", 0.25, ap.get_animation("some").length / maxf(seg, 0.1)); var tw := create_tween(); tw.tween_interval(seg * 0.30); tw.tween_method(func(v: float) -> void: param(&"some", v), 0.0, 1.0, seg * 0.70); await tw.finished; visible = false
func surge(seg := 1.6) -> void: visible = true; toca("parado", 0.0); await create_tween().tween_method(func(v: float) -> void: param(&"some", v), 1.0, 0.0, seg).finished

func _process(dt: float) -> void:
	var c := _clip.trim_suffix("_s"); if c in ["troca", "serve_cha"] and ap.is_playing(): confere(c, ap.current_animation_position)
	if _olha != null: var d: Vector3 = _olha - global_position; rotation.y = lerp_angle(rotation.y, atan2(d.x, d.z), 1.0 - exp(-dt * 2.5))
