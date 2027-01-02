class_name PaperChild
extends Villager
## A {menina} de papel (capítulo 12): uma cópia torta, que só sabe acenar. Depois do pedido (paper_fix.gd) ela tem o rosto e o jeito que o jogador deu, corre na duna com uma pipa e aponta o que ainda está fechado.
const FOLHA := Color("dcc498")
const TINTA := Color("332168")
const CASA := Vector2(147.6, 153.0)            # por onde ela corre, longe da duna do duelo
const ROSTOS := ["riso", "lingua", "sono"]
const JEITOS := ["pula", "gira", "danca"]
var pedido: Dictionary
var feita := false
var rosto := -1
var jeito := -1
var _cara_no: Node3D
var _mts: Array[ShaderMaterial] = []
var _pipa: Node3D
var _linha: MeshInstance3D
var _pausa := 1.0
var _apontou := {}
var _gira := 0.0
var _pulo := -1.0

func _init() -> void: super._init("menina")

func comeca(p: Dictionary, ja: bool) -> void:
	pedido = p; feita = ja; estado = 2; var c: Shader = load("res://assets/shaders/papel_vivo.gdshader"); var k := ShaderMaterial.new(); k.shader = load("res://assets/shaders/ink_outline.gdshader"); k.set_shader_parameter("largura", 2.2); k.set_shader_parameter("cor", Color("241a4a")); k.set_shader_parameter("cor_da_peca", 0.0)
	for n in InkMaterials.malhas(modelo):
		if n == corpo_sombra: continue
		n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for s in n.mesh.get_surface_count(): var v := n.get_surface_override_material(s) as ShaderMaterial; if v: var mt := ShaderMaterial.new(); mt.shader = c; mt.next_pass = k; mt.set_shader_parameter("tex", v.get_shader_parameter("tex")); n.set_surface_override_material(s, mt); _mts.append(mt)
	mats.clear(); if corpo_sombra: corpo_sombra.queue_free(); corpo_sombra = null
	toca("parado", 0.0); _poe_cara("pisca", ""); var x: float = CASA.x + 1.0 if ja else float(p.x) + 0.9; poe(Vector3(x, Game.nivel.altura(x), 0.8 if ja else -1.5), -1.0)
	if ja: var q: Array = Game.dados.marcas.get("papel_menina", [0, 0]); poe_rosto(int(q[0])); jeito = int(q[1]); poe_pipa()
	else: poe_rosto(-1)

## Os riscos de cada rosto, num quadrado de -0.5 a 0.5. -1 é o da cópia: um olho em cada altura e a boca fora do lugar.
static func riscos(i: int) -> Array:
	match i:
		0: return [_curva(-0.22, 0.10, 0.11, 0.10), _curva(0.22, 0.10, 0.11, 0.10), _curva(0.0, -0.14, 0.22, -0.16)]
		1: return [_bola(-0.22, 0.13, 0.05, 0.08), _curva(0.22, 0.12, 0.10, 0.07), _curva(0.0, -0.12, 0.20, -0.08), _lista([[-0.02, -0.17], [-0.01, -0.34], [0.07, -0.38], [0.13, -0.32], [0.12, -0.16]])]
		2: return [_curva(-0.22, 0.13, 0.12, -0.08), _curva(0.22, 0.13, 0.12, -0.08), _bola(0.03, -0.18, 0.07, 0.08)]
	return [_bola(-0.24, 0.22, 0.04, 0.05), _bola(0.16, 0.02, 0.08, 0.10), _lista([[-0.02, -0.26], [0.10, -0.20], [0.20, -0.28], [0.32, -0.20]])]
static func _curva(x: float, y: float, a: float, h: float) -> PackedVector2Array:
	var r := PackedVector2Array(); for i in 17: var u := i / 16.0; r.append(Vector2(x - a + 2.0 * a * u, y + h * sin(PI * u)))
	return r
static func _bola(x: float, y: float, a: float, b: float) -> PackedVector2Array:
	var r := PackedVector2Array(); for i in 21: var u := TAU * i / 20.0; r.append(Vector2(x + a * cos(u), y + b * sin(u)))
	return r
static func _lista(l: Array) -> PackedVector2Array: return Footprints.liso(l.map(func(q: Array) -> Vector2: return Vector2(q[0], q[1])))

## Um rosto de papel, do tamanho pedido: a folha redonda e os riscos por cima.
static func desenha(i: int, tam: float, folha := true) -> Node3D:
	var o := Node3D.new(); if folha: var c := CylinderMesh.new(); c.top_radius = 0.5; c.bottom_radius = 0.5; c.height = 0.01; c.radial_segments = 28; c.rings = 1; var d := MeshInstance3D.new(); d.mesh = c; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = FOLHA; d.material_override = mt; d.rotation.x = PI / 2; d.scale = Vector3(1, 1, 1.06); d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(d)
	for r: PackedVector2Array in riscos(i): var f := HammerBeat.fita(r, 0.06, 1.0, 0.0, TINTA); f.position.z = 0.012; o.add_child(f)
	o.scale = Vector3.ONE * tam; return o

func poe_rosto(i: int) -> void:
	if _cara_no == null: _cara_no = Node3D.new(); add_child(_cara_no)
	for c in _cara_no.get_children(): c.queue_free()
	rosto = i; var o := desenha(i, 0.30); _cara_no.add_child(o); if i < 0: o.rotation.z = 0.22

func poe_pipa() -> void:
	if _pipa: return
	feita = true; _pipa = Node3D.new(); Game.nivel.add_child(_pipa); var k: RefCounted = load("res://scripts/story/kite.gd").new(); var c: MeshInstance3D = k._papel(); (c.material_override as StandardMaterial3D).albedo_color.a = 1.0; _pipa.add_child(c); var f := HammerBeat.fita(Footprints.liso([Vector2(0, -0.62), Vector2(0.16, -0.82), Vector2(-0.10, -1.0), Vector2(0.10, -1.22)]), 0.05, 1.0, 0.0, Color("d8434f")); _pipa.add_child(f); _pipa.scale = Vector3.ONE * 0.8; _pipa.global_position = global_position + Vector3(0.8, 2.6, -0.5)
	_linha = MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3(0.012, 1, 0.012); _linha.mesh = b; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("f2f6ff"); _linha.material_override = mt; _linha.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(_linha)

func faz(i: int) -> void:
	match JEITOS[i]:
		"pula": _pulo = 0.0; gesto("comemora", 1.5)
		"gira": _gira = TAU * 2.0; gesto("comemora", 1.5)
		"danca": gesto("inclina")

func _osso_da(n: String) -> Transform3D: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(n))

func _process(dt: float) -> void:
	super._process(dt); if _cara_no == null: return
	rotation.z = 0.0 if feita else 0.06 * sin(_t * 1.6) + 0.05; if _gira > 0.0: _gira = maxf(_gira - dt * 9.0, 0.0); modelo.rotation.y = _gira
	if _pulo >= 0.0: _pulo += dt; modelo.position.y = 0.38 * absf(sin(_pulo * 6.3)); if _pulo > 1.5: _pulo = -1.0; modelo.position.y = 0.0
	var h := _osso_da("head"); var fr := modelo.global_basis.z.normalized(); _cara_no.global_transform = Transform3D(Basis.looking_at(-fr), h.origin + Vector3(0, 0.17, 0) + fr * 0.27)
	if not feita:
		if _gesto == "" and not Game.cena: gesto("comemora", 1.6); _gesto_t = 1.6
		return
	if _pipa: _voa(dt)
	var m := Game.missoes; if m == null or m.em_cena() or m.em_luta or m.pedidos.fazendo: return
	_pausa -= dt; if _pausa > 0.0: return
	_pausa = randf_range(4.0, 6.5); if _aponta(m) or _pausa < 1.0: return
	if randf() < 0.55: corre(randf_range(CASA.x, CASA.y))
	else: faz(jeito)

func _voa(dt: float) -> void:
	var quer := global_position + Vector3(-1.1 * lado + 0.35 * sin(_t * 0.9), 2.9 + 0.25 * sin(_t * 1.7), -0.7); _pipa.global_position = _pipa.global_position.lerp(quer, 1.0 - exp(-dt * 2.2)); _pipa.rotation = Vector3(0, 0.2 * sin(_t * 1.1), 0.25 * sin(_t * 1.5) + 0.2 * lado)
	var a := _osso_da("mao_R").origin; var b := _pipa.global_position; var d := b - a; var y := d.normalized(); var x := y.cross(Vector3.BACK).normalized(); _linha.global_transform = Transform3D(Basis(x, d, x.cross(y)), (a + b) * 0.5)

## Ele chegou perto e ainda falta abrir alguma coisa: ela corre um pouco para aquele lado, aponta, e a tinta voa para lá.
func _aponta(m: MissionManager) -> bool:
	var j := Game.jogador; if absf(j.global_position.x - global_position.x) > 6.5: return false
	var l := m.para_abrir(); if l.is_empty(): return false
	l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return absf(a.global_position.x - global_position.x) < absf(b.global_position.x - global_position.x)); var f: Node3D = l[0]; if _apontou.get(f.id, -99.0) > _t - 14.0: return false
	if Game.hud.voz.ocupada(): _pausa = 0.4; return false
	var livre := j.global_position.x + 1.7 * signf(f.global_position.x - global_position.x); if absf(livre - global_position.x) > 0.3: corre(livre); _pausa = absf(livre - global_position.x) / 3.2 + 0.2; return false     # do lado dele para onde vai apontar: o braço precisa aparecer
	_apontou[f.id] = _t; var s := signf(f.global_position.x - global_position.x); lado = s; _olha = global_position + Vector3(s * 4.0, 0, 1.0); gesto("aponta"); var p := centro() + Vector3(s * 0.4, 0.3, 0.2); for i in 7: Game.combate.fx.flui(p, func() -> Vector3: return p + Vector3(s * 5.0, 1.2, 0), 1, 0.9 + 0.08 * i, "luz", 0.10, 0.6)
	Sound.toca("papel", -6.0, 1.3); if not Game.hud.voz.ocupada(): Game.hud.voz.fala("tinta", "Ela está apontando. Tem coisa fechada para a %s." % ("direita" if s > 0.0 else "esquerda"))
	return true
