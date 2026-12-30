class_name FestLights
extends Node3D
## As luzes da vila da festa (capítulo 4): cordões de lanternas e bandeirinhas, janelas com gente em silhueta e a cor que tudo isso joga no chão.
## Mora em WorldLevel.festa. Tudo muda de uma vez: `cor`, `forca`, `bate` (o tambor), `sorri` e `danca`. Quatro chamadas de desenho por trecho, sem luz de verdade.

const LARANJA := Color("ff9a3c")
const TONS := ["d8323c", "f2ead6", "1f8f8c", "f0b02e", "7a3fa0", "e86a2a"]
var tom_a := LARANJA                           # lanternas ímpares, janelas e chão
var tom_b := Color("ff6a4a")                   # lanternas pares
var brilho := 1.0
var rosto := 0.0
var ritmo := 1.35                              # compassos da dança das silhuetas por segundo
var _danca := 1.0
var _pulso := 0.0
var _passo := 0.0
var _d: Dictionary
var _lan := ShaderMaterial.new()
var _ban := ShaderMaterial.new()
var _vul := ShaderMaterial.new()
var _hal: Array[ShaderMaterial] = []
var _chao: Array = []                          # [nó, posição, raio]: círculos de luz no chão
var _tw := {}
var _sujo := true
var _espera := 0.0
var _x := 0.0
## A noite vai caindo conforme ele anda (só avança). Para a missão mandar na hora sozinha, com WorldLevel.noite(): false.
var anoitece := true

func _init(d: Dictionary) -> void: _d = d; name = "festa"

func _ready() -> void:
	_lan.shader = load("res://assets/shaders/festa_lanterna.gdshader"); _ban.shader = load("res://assets/shaders/festa_bandeira.gdshader"); _vul.shader = load("res://assets/shaders/festa_vulto.gdshader")
	for i in 2: var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/halos.gdshader"); _hal.append(m)
	var g := RandomNumberGenerator.new(); g.seed = 11; var l: Array = []; var b: Array = []; var fio := PackedVector3Array()
	for q: Array in _d.get("lanternas", []): l.append([Vector3(q[0], q[1], q[2]), q[3], q[4]])
	for q: Array in _d.get("cordoes", []):                                              # [x0, y0, z0, x1, y1, z1, quanto cai, o que leva (0 bandeirinhas, 1 lanternas, 2 os dois), distância entre eles]
		var a := Vector3(q[0], q[1], q[2]); var c := Vector3(q[3], q[4], q[5]); var cai: float = q[6]; var em := func(u: float) -> Vector3: return a.lerp(c, u) - Vector3(0, cai * 4.0 * u * (1.0 - u), 0)
		for i in 12: fio.append_array([em.call(i / 12.0), em.call((i + 1) / 12.0)])
		var n := maxi(int(a.distance_to(c) / float(q[8])), 1)
		for i in n:
			var p: Vector3 = em.call((i + 0.5) / n); var leva: int = q[7]
			if leva == 1 or leva == 2 and i % 4 == 1: l.append([p - Vector3(0, 0.40, 0), 0.20 + 0.03 * g.randf(), 1.0 if g.randf() < 0.34 else 0.0])
			else: b.append([p, atan2(c.y - a.y, Vector2(c.x - a.x, c.z - a.z).length()), g.randf_range(0.30, 0.40), atan2(-(c.z - a.z), c.x - a.x)])
	_fios(fio); var k := 0
	for t: Array in _trechos(l, func(q: Array) -> float: return q[0].x):
		for par in 2:
			var h: Array = []
			for i in t.size(): if i % 2 == par: h.append(t[i])
			_multi(h.size(), _hal[par], QuadMesh.new(), func(mm: MultiMesh, i: int) -> void: mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * float(h[i][1]) * 9.0), h[i][0])))
		_multi(t.size(), _lan, QuadMesh.new(), func(mm: MultiMesh, i: int) -> void: mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * float(t[i][1])), t[i][0])); mm.set_instance_custom_data(i, Color(fposmod(t[i][0].x * 0.73 + t[i][0].y * 0.31, 1.0), t[i][2], float(i % 2), 0)))
		k += 1
	var qb := QuadMesh.new(); qb.center_offset = Vector3(0, -0.5, 0); qb.subdivide_depth = 2
	for t: Array in _trechos(b, func(q: Array) -> float: return q[0].x):
		_multi(t.size(), _ban, qb, func(mm: MultiMesh, i: int) -> void:
			var q: Array = t[i]; mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, q[3]) * Basis.from_scale(Vector3(q[2], q[2] * 1.25, 1)), q[0])); mm.set_instance_color(i, Color(TONS[i % TONS.size()]).srgb_to_linear()); mm.set_instance_custom_data(i, Color(fposmod(q[0].x * 0.61, 1.0), [0.0, 2.0, 0.0, 1.0, 2.0][i % 5], 0, 0)))
	for t: Array in _trechos(_d.get("vultos", []), func(q: Array) -> float: return q[0]):  # [x, y, z, largura, altura, giro, quantos]
		_multi(t.size(), _vul, QuadMesh.new(), func(mm: MultiMesh, i: int) -> void: var q: Array = t[i]; mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, deg_to_rad(q[5])) * Basis.from_scale(Vector3(q[3], q[4], 1)), Vector3(q[0], q[1], q[2]))); mm.set_instance_custom_data(i, Color(fposmod(q[0] * 0.377, 1.0), q[6] / 8.0, float(q[3]) / q[4], 0)))
	for q: Array in _d.get("luzes", []): var o := Node.new(); add_child(o); _chao.append([o, Vector3(q[0], q[1], q[2]), float(q[3])])
	_hora()
	_casas(); _manda()

func _exit_tree() -> void:
	for q in _chao: NightLight.tira(q[0])
	RenderingServer.global_shader_parameter_set("luz_cor", Vector4(1.12, 0.84, 0.50, 1.0))

## Os olhos das casas acendem e apagam com as lanternas: as peças da festa dividem dois materiais só dela.
func _casas() -> void:
	var w := get_parent() as WorldLevel; if w == null: return
	for n: String in w.pecas:
		if not n.begins_with("casa_"): continue
		for mi: MeshInstance3D in w.pecas[n]:
			var de: Material = mi.get_surface_override_material(0); if de == null: de = mi.mesh.surface_get_material(0)
			if not _mat_casas.has(de): _mat_casas[de] = de.duplicate()
			mi.set_surface_override_material(0, _mat_casas[de])
var _mat_casas := {}

static func _trechos(l: Array, x: Callable) -> Array:
	var g := {}
	for q in l: var k := floori(x.call(q) / 22.0); if not g.has(k): g[k] = []
	for q in l: g[floori(x.call(q) / 22.0)].append(q)
	return g.values()

func _multi(n: int, m: Material, malha: Mesh, poe: Callable) -> void:
	if n == 0: return
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = m == _ban; mm.use_custom_data = not m in _hal; mm.mesh = malha; mm.instance_count = n; for i in n: poe.call(mm, i)
	var no := MultiMeshInstance3D.new(); no.multimesh = mm; no.material_override = m; no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.extra_cull_margin = 1.0; add_child(no)

func _fios(p: PackedVector3Array) -> void:
	if p.is_empty(): return
	var v := PackedVector3Array(); var u := Vector3(0, 0.011, 0)
	for i in range(0, p.size(), 2): v.append_array([p[i] - u, p[i] + u, p[i + 1] + u, p[i] - u, p[i + 1] + u, p[i + 1] - u])
	var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = v; var me := ArrayMesh.new(); me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("1c1426"); m.cull_mode = BaseMaterial3D.CULL_DISABLED
	var no := MeshInstance3D.new(); no.mesh = me; no.material_override = m; no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(no)

func _process(dt: float) -> void:
	if not is_visible_in_tree(): return                                    # ele está dentro da casa de chá
	_passo = fposmod(_passo + dt * TAU * ritmo * 0.5, TAU)
	if _pulso > 0.0: _pulso = maxf(_pulso - dt * (2.2 + 2.0 * _pulso), 0.0); _sujo = true
	_espera -= dt
	if _espera <= 0.0: _espera = 0.2; _hora(); _sujo = true
	if _sujo: _manda()
	_vul.set_shader_parameter("passo", _passo)

func _manda() -> void:
	_sujo = false; var a := tom_a.srgb_to_linear(); var b := tom_b.srgb_to_linear(); var va := Vector3(a.r, a.g, a.b); var vb := Vector3(b.r, b.g, b.b); var f := brilho * (1.0 + 0.5 * _pulso)
	for m: ShaderMaterial in [_lan, _vul]: m.set_shader_parameter("cor_a", va); m.set_shader_parameter("cor_b", vb); m.set_shader_parameter("forca", brilho); m.set_shader_parameter("pulso", _pulso); m.set_shader_parameter("sorri", rosto)
	_vul.set_shader_parameter("danca", _danca)
	for m: ShaderMaterial in _mat_casas.values(): m.set_shader_parameter("lume", clampf(brilho, 0.0, 1.0))
	for i in 2: _hal[i].set_shader_parameter("cor", tom_b if i else tom_a); _hal[i].set_shader_parameter("forca", f * 0.62)
	var claro := maxf(maxf(tom_a.r, tom_a.g), maxf(tom_a.b, 0.01)); var l := Vector3(tom_a.r, tom_a.g, tom_a.b) / claro; RenderingServer.global_shader_parameter_set("luz_cor", Vector4(lerpf(0.42, 1.14, l.x), lerpf(0.42, 1.10, l.y), lerpf(0.34, 1.16, l.z), 1.0) * (0.9 + 0.25 * _pulso))
	_chao.sort_custom(func(p: Array, q: Array) -> bool: return absf(p[1].x - _x) < absf(q[1].x - _x))                       # as seis mais perto; as outras duas do jogo ficam livres
	for i in _chao.size(): var q: Array = _chao[i]; NightLight.poe(q[0], q[1], q[2] * clampf(brilho, 0.0, 1.0) * (1.0 + 0.07 * _pulso) if i < 6 else 0.0)

func _hora() -> void:
	var c := get_viewport().get_camera_3d() if is_inside_tree() else null; _x = Game.jogador.global_position.x if Game.jogador else (c.global_position.x if c else 0.0)
	var w := get_parent() as WorldLevel; var h: Array = _d.get("horas", [])
	if not anoitece or w == null or h.is_empty(): return
	var k: float = h[0][1]
	for i in range(1, h.size()): k = lerpf(k, h[i][1], clampf((_x - h[i - 1][0]) / (h[i][0] - h[i - 1][0]), 0.0, 1.0))
	if k > w.hora + 0.002: w._poe_hora(minf(k, w.hora + 0.02) if w.hora > 0.0 and Game.jogador else k)

func _vai(que: String, seg: float, f: Callable, de: Variant, ate: Variant) -> void:
	if _tw.has(que) and _tw[que]: _tw[que].kill()
	if seg <= 0.0: f.call(ate); _sujo = true; return
	_tw[que] = create_tween(); _tw[que].tween_method(func(v: Variant) -> void: f.call(v); _sujo = true, de, ate, seg).set_trans(Tween.TRANS_SINE)

# ---------------------------------------------------------------- o que a história e a luta pedem
## A cor de todas. Com `b`, as lanternas se alternam entre as duas.
func cor(a: Color, seg := 0.4, b := Color(0, 0, 0, 0)) -> void:
	_vai("a", seg, func(v: Color) -> void: tom_a = v, tom_a, a); _vai("b", seg, func(v: Color) -> void: tom_b = v, tom_b, b if b.a > 0.0 else a)
## 0 = apagadas, 1 = como na festa.
func forca(v: float, seg := 0.4) -> void: _vai("f", seg, func(q: float) -> void: brilho = q, brilho, v)
## Uma batida do tambor: tudo pula e acende junto.
func bate(v := 1.0) -> void: _pulso = maxf(_pulso, v); _sujo = true
## 1 = todas as lanternas mostram o sorriso, e as silhuetas param de dançar e olham para fora.
func sorri(v: float, seg := 1.2) -> void: _vai("s", seg, func(q: float) -> void: rosto = q, rosto, v)
func danca(v: float, seg := 0.8) -> void: _vai("d", seg, func(q: float) -> void: _danca = q, _danca, v)
