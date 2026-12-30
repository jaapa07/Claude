class_name GreatBrush
extends Node3D
## O pincel grande, feito de tinta, que o Sakray move com a mente. A ponta fica na origem; o cabo segue o +Y.

var alvo := Vector3.ZERO
var normal := Vector3.BACK                     # para fora do papel
var toca := false                              # encostado no papel
var esc := 1.0
var direto := false                            # sem mola: a ponta vai exatamente onde mandam (traços rápidos)
var fica := false                              # ao ir embora só se esconde, para ser chamado de novo
var _p := Vector3.INF
var _v := Vector3.ZERO
var _d := Vector3.UP
var _t := randf() * 9.0
var _nasce := 0.0
var _some := false
var _cabo := MeshInstance3D.new()
var _cerdas := MeshInstance3D.new()
var _luz := MeshInstance3D.new()
var _dobra := Vector2.ZERO
static var _malhas: Array = []

func _init() -> void:
	top_level = true
	if _malhas.is_empty():
		var a := Image.create(4, 1, false, Image.FORMAT_RGB8); for i in 4: a.set_pixel(i, 0, [Color("b8362b"), Color("f0b945"), Color("5f1a1e"), Color("f7ecd2")][i])
		var b := Image.create(32, 16, false, Image.FORMAT_RGBA8)
		for x in 32:
			for y in 16: var k := y / 15.0; var fio := 0.5 + 0.5 * sin(x * 2.4) * cos(x * 0.9 + 1.0); var c := Color("071038").lerp(Color("2450e6"), fio * 0.6).lerp(Color("f3f6ff"), smoothstep(0.74, 0.96, k)); b.set_pixel(x, y, Color(c, 0.10 + 0.70 * smoothstep(0.62, 0.95, fio) * (1.0 - k) + 0.22 * smoothstep(0.25, 0.0, k)))
		var mt := InkMaterials.toon(ImageTexture.create_from_image(a), 2.0); var mv := InkMaterials.vivo(ImageTexture.create_from_image(b), 2.0, Color("2a6cff")); mv.set_shader_parameter("energia", 1.4)
		_malhas = [_torno([[0.270, 0.0, 1], [0.270, 0.046, 1], [0.285, 0.052, 1], [0.345, 0.050, 1], [0.352, 0.040, 1], [0.353, 0.036, 0], [0.50, 0.033, 0], [0.560, 0.032, 0], [0.561, 0.040, 1], [0.585, 0.040, 1], [0.586, 0.032, 2], [0.655, 0.031, 2], [0.656, 0.039, 1], [0.680, 0.039, 1], [0.681, 0.031, 0], [0.90, 0.026, 0], [0.901, 0.035, 1], [0.930, 0.038, 1], [0.958, 0.028, 1], [0.970, 0.0, 1]], 14, true), mt, _torno([[0.0, 0.0, 0.0], [0.010, 0.008, 0.03], [0.040, 0.030, 0.12], [0.085, 0.056, 0.30], [0.140, 0.071, 0.48], [0.195, 0.068, 0.66], [0.240, 0.055, 0.84], [0.280, 0.044, 1.0]], 16, false), mv]
	_cabo.mesh = _malhas[0]; _cabo.material_override = _malhas[1]; _cerdas.mesh = _malhas[2]; _cerdas.material_override = _malhas[3]
	for m: MeshInstance3D in [_cabo, _cerdas]: m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.extra_cull_margin = 1.0; add_child(m)
	_luz.mesh = QuadMesh.new(); _luz.material_override = WorldLevel.shader("clarao"); _luz.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_luz); _luz.top_level = true; visible = false

## Peça de torno: [altura, raio, cor]. Com `chapado`, a cor é uma casa da paleta; sem, é a altura na textura das cerdas.
static func _torno(perfil: Array, lados: int, chapado: bool) -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := perfil.size()
	for i in n:
		var a: Array = perfil[maxi(i - 1, 0)]; var b: Array = perfil[mini(i + 1, n - 1)]; var inc := Vector2(float(b[0]) - float(a[0]), float(a[1]) - float(b[1])).normalized()
		for k in lados + 1:
			var g := TAU * k / lados; var r: float = perfil[i][1]; st.set_color(Color(1, 1, 0, 0)); st.set_uv(Vector2((float(perfil[i][2]) + 0.5) / 4.0, 0.5) if chapado else Vector2(float(k) / lados, float(perfil[i][2]))); st.set_normal(Vector3(cos(g) * inc.x, inc.y, sin(g) * inc.x).normalized()); st.add_vertex(Vector3(cos(g) * r, perfil[i][0], sin(g) * r))
	for i in n - 1:
		for k in lados:
			var a := i * (lados + 1) + k; var b := a + lados + 1
			for v: int in [a, a + 1, b, a + 1, b + 1, b]: st.add_index(v)
	return st.commit()

## Nasce da tinta que sai da pena.
func surge(de: Vector3) -> void: _p = de; _v = Vector3.ZERO; visible = true; _some = false

func vai_embora() -> void: _some = true; toca = false

func _process(dt: float) -> void:
	if not visible or not _p.is_finite(): return
	dt = minf(dt, 0.04); _t += dt; _nasce = move_toward(_nasce, 0.0 if _some else 1.0, dt * (3.6 if _some else 2.4))
	if _some and _nasce <= 0.0:
		if fica: visible = false
		else: queue_free()
		return
	var quer := alvo + normal * ((0.004 if toca else 0.20 + 0.03 * sin(_t * 3.1)) * esc); var rig := 1500.0 if toca else 170.0; var am := 78.0 if toca else 24.0; var k := 2 if dt > 0.02 else 1
	if direto: _v = _v.lerp((alvo - _p) / dt, 0.5); _p = alvo; k = 0
	for i in k: _v += ((quer - _p) * rig - _v * am) * dt / k; _p += _v * dt / k
	var cam := get_viewport().get_camera_3d(); var x := cam.global_basis.x if cam else Vector3.RIGHT; var v := _v.limit_length(7.0 * esc) / esc
	var d := (normal * 0.55 + Vector3.UP * 0.80 + x * 0.42 - v * 0.085 + Vector3(sin(_t * 1.3), 0, cos(_t * 1.1)) * 0.05).normalized(); _d = _d.lerp(d, 1.0 - exp(-dt * 10.0)).normalized()
	var e := esc * _nasce * _nasce * (3.0 - 2.0 * _nasce); var y := _d; var bx := y.cross(normal).normalized(); if bx.length() < 0.5: bx = Vector3.RIGHT
	global_transform = Transform3D(Basis(bx, y, bx.cross(y)).scaled(Vector3.ONE * maxf(e, 0.001)), _p)
	var l := global_basis.orthonormalized().inverse() * v; _dobra = _dobra.lerp(Vector2(-l.z, l.x) * (0.10 if toca else 0.03), 1.0 - exp(-dt * 16.0)).limit_length(0.65); var ap := 1.0 if toca else 0.0
	_cerdas.basis = Basis.from_euler(Vector3(_dobra.x, 0, _dobra.y)).scaled(Vector3(1.0 + 0.30 * ap, 1.0 - 0.10 * ap, 1.0 + 0.30 * ap)); _cerdas.position = Vector3(0, 0.28, 0) - _cerdas.basis * Vector3(0, 0.28, 0)
	_luz.global_position = _p + normal * 0.05 * esc; _luz.scale = Vector3.ONE * (0.62 if toca else 0.45) * esc * (1.0 + 0.08 * sin(_t * 17.0)); _luz.material_override.set_shader_parameter("forca", (0.42 if toca else 0.22) * _nasce)
