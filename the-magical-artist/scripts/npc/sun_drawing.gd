class_name SunDrawing
extends Node3D
## O sol que a menina não terminou. Nasce dos riscos do jogador, acende e fica em cima do quintal dela para sempre.

const TAM := 0.62                               # raio, em metros
const PONTAS := 8
var _riscos: Array[ShaderMaterial] = []
var _total: Array[float] = []
var _halo: ShaderMaterial
var _raios: Node3D
var _t := 0.0
var aceso := 0.0

func _init() -> void:
	var h := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2.ONE * TAM * 7.0; h.mesh = q; _halo = _mat("ui_halo"); h.material_override = _halo; h.position.z = -0.06; h.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(h); _raios = Node3D.new(); add_child(_raios)
	var i := 0
	for l: PackedVector2Array in tracos():
		var m := MeshInstance3D.new(); m.mesh = _fita(l, 0.15 if i == 0 else 0.12); var mt := _mat("ui_giz"); mt.set_shader_parameter("cor", Color("ffb52e") if i == 0 else Color("ff8a2b")); m.material_override = mt; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; (self if i == 0 else _raios).add_child(m); _riscos.append(mt); i += 1

static func _mat(n: String) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/%s.gdshader" % n); return m

## O círculo e, em volta dele, as pontas, em uma linha só: é só rodear com o dedo.
static func tracos() -> Array:
	var c := PackedVector2Array(); var p := PackedVector2Array(); var n := PONTAS * 8
	for i in 49: var a := PI * 0.62 - TAU * 1.05 * i / 48.0; c.append(Vector2(cos(a), sin(a) * 0.96) * TAM * (1.0 - 0.05 * i / 48.0))
	for i in n + 1: var a := PI * 0.5 - TAU * i / n; var k := absf(fposmod(float(i) / 8.0, 1.0) * 2.0 - 1.0); p.append(Vector2(cos(a), sin(a)) * TAM * lerpf(1.24, 1.66, pow(k, 0.85)))
	return [c, p]

func _fita(pts: PackedVector2Array, larg: float) -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var s := 0.0
	for i in pts.size():
		var d := (pts[mini(i + 1, pts.size() - 1)] - pts[maxi(i - 1, 0)]).normalized(); if i > 0: s += pts[i].distance_to(pts[i - 1])
		var l := Vector2(-d.y, d.x) * larg * 0.5
		for k: float in [-1.0, 1.0]: st.set_uv(Vector2(s, k * 0.5 + 0.5)); st.add_vertex(Vector3(pts[i].x + l.x * k, pts[i].y + l.y * k, 0.0))
	_total.append(s); return st.commit()

## `u` de 0 a 1 percorre os dois riscos.
func leva(u: float) -> void: for i in 2: _riscos[i].set_shader_parameter("feito", clampf(u * 2.0 - i, 0.0, 1.0) * (_total[i] + 0.1))

func acende(seg := 0.9) -> void: leva(1.0); create_tween().tween_method(_luz, aceso, 1.0, maxf(seg, 0.01)).set_trans(Tween.TRANS_SINE)
func _luz(v: float) -> void: aceso = v; _halo.set_shader_parameter("forca", v * 0.75); for m in _riscos: m.set_shader_parameter("acende", v)

func _process(dt: float) -> void:
	_t += dt; if aceso <= 0.0: return
	_raios.rotation.z = -_t * 0.16 * aceso; var p := 1.0 + 0.03 * aceso * sin(_t * 2.1); scale = Vector3(p, 2.0 - p, 1.0)
