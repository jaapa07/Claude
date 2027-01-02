class_name PastOrb
extends Node3D
## O orbe de {morgana}, emprestado (capítulo 29): posto diante de um lugar, abre um círculo em que ele volta a ser o que já foi. "orbe" no arquivo da fase liga, junto com "breu".
## Dentro do círculo, o que existia é firme (anda-se em cima) e o que desabou depois não está lá. O que ele pinta ontem continua hoje, velho.
## "orbe": {de: a missão em que ele passa a ter o orbe, mar: y da água, lugares: [{id, x, y, raio, ponte: [de, ate], tapa: [de, ate], ontem: [[peca, x, y, z, yaw, esc]...], hoje: [[...]...], gente: [[x, z, giro, corpo, roupa, pele, movimento, rosto, tamanho]...]}]}
## Nunca há tempo contado: o círculo fica aberto enquanto ele estiver por perto, e o orbe volta sozinho quando ele se afasta.

signal abriu(id: String)
const ABRE := 0.9
const FOLGA := 1.5                             # de quão longe da beira ele já pode pôr o orbe
var nivel: WorldLevel
var lugares := {}                              # id -> Lugar
var aberto: Lugar
var r := 0.0
var tem := false
var de_missao := 2
var preso := false                             # a história segura o círculo aberto
var bola := MeshInstance3D.new()
var _bolha := MeshInstance3D.new()
var _mb := ShaderMaterial.new()
var _mv := ShaderMaterial.new()
var _mar: MeshInstance3D
var _mm: ShaderMaterial
var _clarao := NightFlame.new(0.5, 0.9)
var _quer := 0.0
var _t := 0.0

static func aqui() -> PastOrb: return Game.nivel.orbe if Game.nivel else null

func monta(n: WorldLevel, d: Dictionary) -> void:
	nivel = n; de_missao = d.get("de", 2); var s := SphereMesh.new(); s.radius = 1.0; s.height = 2.0; s.radial_segments = 28; s.rings = 14
	for q: Array in [[_bolha, _mb], [bola, _mv]]: q[1].shader = load("res://assets/environments/abismo/bolha.gdshader"); q[0].mesh = s; q[0].material_override = q[1]; q[0].cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(q[0]); q[0].visible = false
	_mv.set_shader_parameter("cheio", 1.0); bola.scale = Vector3.ONE * 0.24; _clarao.so_clarao(); _clarao.cor(Color("1c4fff"), Color("d8f6ff"), Color("79c8ff")); add_child(_clarao); _clarao.forca = 0.0
	if d.has("mar"):
		_mar = MeshInstance3D.new(); var p := PlaneMesh.new(); p.size = Vector2(120, 74); p.subdivide_width = 56; p.subdivide_depth = 34; _mm = ShaderMaterial.new(); _mm.shader = load("res://assets/environments/abismo/mar_negro.gdshader"); _mar.mesh = p; _mar.material_override = _mm; _mar.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _mar.extra_cull_margin = 4.0; add_child(_mar); _mar.position = Vector3(0, d.mar, -24)
	for q: Dictionary in d.get("lugares", []): var l := Lugar.new(q, n); lugares[q.id] = l; add_child(l); if q.has("pinta") and n.lacunas.has(q.pinta): n.lacunas[q.pinta].visible = false      # só se desenha no que já foi

## O lugar que ele alcança de onde está.
func perto(x: float) -> Lugar:
	for l: Lugar in lugares.values(): if absf(x - l.x) < l.raio + FOLGA: return l
	return null

func abre(l: Lugar) -> void:
	if aberto == l: return
	if aberto: fecha(true)
	aberto = l; _quer = l.raio; l.abre(true); bola.visible = true; Sound.toca("portal", -4.0, 1.25); Sound.toca("nota_alta", -4.0, 0.7); var w := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); w.tween_method(func(v: float) -> void: _raio(v), 0.05, l.raio, ABRE); var b := bola.global_position; create_tween().tween_method(func(v: float) -> void: bola.global_position = b.lerp(l.olho(), v), 0.0, 1.0, 0.5); abriu.emit(l.id)

func fecha(ja := false) -> void:
	if aberto == null: return
	var l := aberto; aberto = null; _quer = 0.0; l.abre(false); Sound.toca("sopro", -4.0, 1.3)
	if ja: _raio(0.0, l); return
	create_tween().tween_method(func(v: float) -> void: if aberto == null: _raio(v, l), l.raio, 0.0, 0.5)

func _raio(v: float, l: Lugar = aberto) -> void:
	r = v; if l == null: return
	l.mostra(v); _bolha.visible = v > 0.05; _bolha.global_position = l.olho(); _bolha.scale = Vector3.ONE * maxf(v, 0.01); if _mm: var o := l.olho(); _mm.set_shader_parameter("orbe", Vector4(o.x, o.y, o.z, v))
	NightLight.poe(l, l.olho(), v * 1.04)

func _process(dt: float) -> void:
	_t += dt; var j := Game.jogador; var m := Game.missoes; if j == null or m == null: return
	if _mar: var c := get_viewport().get_camera_3d(); if c: _mar.position.x = snappedf(c.global_position.x, 120.0 / 57.0)
	tem = tem or m.atual >= de_missao or Game.dados.livre or m.explorando
	if aberto == null and bola.visible or tem and aberto == null:
		bola.visible = tem; var alvo := j.global_position + Vector3(-0.62 * j.lado, 1.72 + 0.08 * sin(_t * 1.9), -0.35); bola.global_position = alvo if bola.global_position.distance_to(alvo) > 9.0 else bola.global_position.lerp(alvo, 1.0 - exp(-dt * 6.0))
	_clarao.global_position = bola.global_position + Vector3(0, 0, 0.1); _clarao.forca = move_toward(_clarao.forca, (0.9 if aberto else 0.5) if bola.visible else 0.0, dt * 2.0)
	if aberto and not preso and absf(j.global_position.x - aberto.x) > aberto.raio + FOLGA + 0.8 and not m.em_cena(): fecha()
	var l := perto(j.global_position.x) if tem and aberto == null and not m.em_cena() and not m._pintando and not m.em_luta and j.livre() and j.is_on_floor() else null
	if l and _tem_bau(j.global_position): l = null
	if l:
		m.convite_extra = "Pôr o orbe"
		if Input.is_action_just_pressed("usar"): m.convite_extra = ""; abre(l)
	elif m.convite_extra == "Pôr o orbe": m.convite_extra = ""

func _tem_bau(p: Vector3) -> bool: return Game.missoes.fechaduras().values().any(func(f: Node3D) -> bool: return not f.feita and f.pode() and f.perto(p))
func _exit_tree() -> void: for l: Lugar in lugares.values(): NightLight.tira(l)

## Um lugar que lembra.
class Lugar extends Node3D:
	var d := {}
	var id := ""
	var x := 0.0
	var raio := 6.5
	var gente: Array[FestivalBody] = []
	var _nivel: WorldLevel
	var _ontem := Node3D.new()
	var _mats: Array[ShaderMaterial] = []      # [dentro...]
	var _fora: Array[ShaderMaterial] = []
	var _chao := StaticBody3D.new()
	var _muro := StaticBody3D.new()
	static var _prontos := {}
	func _init(q: Dictionary, n: WorldLevel) -> void: d = q; id = q.id; x = q.x; raio = q.get("raio", 6.5); _nivel = n; name = "lugar_" + id
	func olho() -> Vector3: return Vector3(x, _nivel.altura(x) + float(d.get("y", 2.5)), float(d.get("z", -1.4)))
	func _ready() -> void:
		add_child(_ontem); _ontem.visible = false
		for q: Array in d.get("ontem", []): _ontem.add_child(_peca(q, _mats))
		for q: Array in d.get("hoje", []): add_child(_peca(q, _fora))
		for c: StaticBody3D in [_chao, _muro]: c.collision_layer = 0; add_child(c)
		if d.has("ponte"):
			var a: float = d.ponte[0]; var b: float = d.ponte[1]; PaintGap._caixa(_chao, Vector3((a + b) / 2.0, _nivel.altura(a) - 0.25, 0), Vector3(b - a + 0.1, 0.5, 14.0))
			for k: float in [a + 0.35, b - 0.35]: PaintGap._caixa(_muro, Vector3(k, _nivel.altura(a) + 3.5, 0), Vector3(0.3, 9.0, 16.0))
		if d.has("tapa"): PaintGap._caixa(_muro, Vector3((float(d.tapa[0]) + float(d.tapa[1])) / 2.0, _nivel.altura(x) + 3.5, 0), Vector3(float(d.tapa[1]) - float(d.tapa[0]), 9.0, 16.0))
		_muro.collision_layer = 1
		for g: Array in d.get("gente", []):
			var b := FestivalBody.new(g[3], -1, int(g[4]), int(g[5])); _ontem.add_child(b); b.position = Vector3(g[0], _nivel.altura(g[0]), g[1]); b.rotation_degrees.y = g[2]; b.scale = Vector3.ONE * float(g[8]); b.tinta(0.0); if int(g[7]) >= 0: b.ganha_rosto(int(g[7]))
			b.toca(g[6], 0.0); gente.append(b)
		_ontem.process_mode = Node.PROCESS_MODE_DISABLED; mostra(0.0)
	## A mesma peça com o círculo do orbe no material. Uma cópia por pintura, dentro ou fora.
	func _peca(q: Array, l: Array[ShaderMaterial]) -> MeshInstance3D:
		var n := WorldKit.peca(q[0]); n.position = Vector3(q[1], _nivel.altura(q[1]) + float(q[2]), q[3]); n.rotation_degrees.y = q[4]; n.scale = Vector3.ONE * float(q[5]); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var dentro := l == _mats
		for s in n.mesh.get_surface_count():
			var b: ShaderMaterial = n.get_surface_override_material(s); if b == null: b = n.mesh.surface_get_material(s)
			var k := "%s_%d_%s" % [id, b.get_instance_id(), dentro]
			if not _prontos.has(k) or _prontos[k] == null:
				var c: ShaderMaterial = b.duplicate(); c.shader = load("res://assets/environments/abismo/ontem.gdshader"); if b.next_pass: c.next_pass = b.next_pass.duplicate()
				_prontos[k] = c
			n.set_surface_override_material(s, _prontos[k]); if _prontos[k] not in l: l.append(_prontos[k])
		return n
	func abre(sim: bool) -> void:
		_chao.collision_layer = 1 if sim else 0; _muro.collision_layer = 0 if sim else 1; if sim: _ontem.visible = true; _ontem.process_mode = Node.PROCESS_MODE_INHERIT
	func mostra(v: float) -> void:
		var o := olho(); for m in _mats: InkMaterials.ajusta(m, "orbe", Vector4(o.x, o.y, o.z, maxf(v, 0.001)))
		for m in _fora: InkMaterials.ajusta(m, "orbe", Vector4(o.x, o.y, o.z, -maxf(v, 0.001)))
		for g in gente: g.visible = g.global_position.distance_to(o) < v + 0.4
		if v <= 0.01: _ontem.visible = false; _ontem.process_mode = Node.PROCESS_MODE_DISABLED
	func _exit_tree() -> void: for k: String in _prontos.keys(): if k.begins_with(id + "_"): _prontos.erase(k)
