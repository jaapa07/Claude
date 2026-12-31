class_name GoldSea
extends Node3D
## O fim do mundo 2 (capítulo 18): o convés de noite, o mar aceso de ouro e, no horizonte, o vulto da Sombra. Só o vulto: ele não mostra o rosto antes da hora.
## O palco é independente da fase: fica longe dela, com o próprio céu. `apaga`, `surge` e `amanhece` contam a cena.

const LARGO := 13.0
var _ceu := ShaderMaterial.new()
var _mar := ShaderMaterial.new()
var _vulto := ShaderMaterial.new()
var _figura: MeshInstance3D
var _barcos: Array[Node3D] = []
var _t := 0.0

func _init(onde: Vector3) -> void:
	position = onde; var tinta: Texture2D = load("res://assets/environments/tinta.png")
	_ceu.shader = load("res://assets/shaders/ceu_apaga.gdshader"); _mar.shader = load("res://assets/shaders/mar_ouro.gdshader"); _vulto.shader = load("res://assets/shaders/vulto_mar.gdshader"); _vulto.set_shader_parameter("forma", load("res://assets/story/sombra_parede.webp")); _mar.set_shader_parameter("centro", onde.x)
	for m: ShaderMaterial in [_ceu, _mar, _vulto]: m.set_shader_parameter("tinta", tinta)
	_ceu.render_priority = -10; _vulto.render_priority = -5; _quadro(Vector2(420, 125), Vector3(0, 58, -98), _ceu); _figura = _quadro(Vector2(148, 105), Vector3(0, -60, -92), _vulto); _figura.visible = false
	var ma := PlaneMesh.new(); ma.size = Vector2(420, 116); ma.subdivide_width = 60; ma.subdivide_depth = 40; var mi := MeshInstance3D.new(); mi.mesh = ma; mi.material_override = _mar; mi.position = Vector3(0, -2.3, -41); add_child(mi); _conves()
	for i in 14: _barco(Vector3((fmod(i * 7.31, 1.0) - 0.5) * 34.0 + (2.5 if i % 2 else -2.5), -2.15, -6.0 - i * 2.7), 0.75 + fmod(i * 0.37, 0.5))

func _quadro(t: Vector2, p: Vector3, m: Material) -> MeshInstance3D: var q := QuadMesh.new(); q.size = t; var i := MeshInstance3D.new(); i.mesh = q; i.material_override = m; i.position = p; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(i); return i

func _cor(c: Color, brilho := 0.0) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if brilho > 0.0 else BaseMaterial3D.SHADING_MODE_PER_PIXEL; m.roughness = 1.0; return m

func _tabua(st: SurfaceTool, c: Vector3, t: Vector3) -> void: var b := BoxMesh.new(); b.size = t; st.append_from(b, 0, Transform3D(Basis(), c))

## Tábuas, amurada e corda: três malhas para o convés inteiro.
func _conves() -> void:
	var a := SurfaceTool.new(); var b := SurfaceTool.new(); var v := SurfaceTool.new()
	for i in 12: _tabua(a if i % 2 else b, Vector3(0, -0.11 - 0.006 * (i % 3), -2.1 + i * 0.46), Vector3(LARGO * 2.0, 0.2, 0.44))
	for i in 14: _tabua(v, Vector3(-LARGO + 0.3 + i * 1.95, 0.36, -2.35), Vector3(0.13, 0.82, 0.13))
	_tabua(v, Vector3(0, 0.80, -2.35), Vector3(LARGO * 2.0, 0.12, 0.22)); _tabua(v, Vector3(0, -0.5, -2.42), Vector3(LARGO * 2.0, 0.9, 0.16)); _tabua(v, Vector3(9.7, 4.4, -1.3), Vector3(0.34, 9.2, 0.34)); _vela(v)
	for q: Array in [[a, Color("5a3a3a")], [b, Color("4c3034")], [v, Color("7c2f34")]]: q[0].generate_normals(); var mi := MeshInstance3D.new(); mi.mesh = q[0].commit(); mi.material_override = _cor(q[1]); add_child(mi)
	for x: float in [-6.4, 5.2]:
		var l := CylinderMesh.new(); l.top_radius = 0.13; l.bottom_radius = 0.17; l.height = 0.40; l.radial_segments = 8; l.rings = 1; var ch := CylinderMesh.new(); ch.top_radius = 0.05; ch.bottom_radius = 0.24; ch.height = 0.13; ch.radial_segments = 8; var mc := MeshInstance3D.new(); mc.mesh = ch; mc.material_override = _cor(Color("2a1a2c")); mc.position = Vector3(x, 1.38, -2.35); add_child(mc); var mi := MeshInstance3D.new(); mi.mesh = l; mi.material_override = _cor(Color("ffc56a"), 1.0); mi.position = Vector3(x, 1.10, -2.35); add_child(mi); var o := OmniLight3D.new(); o.light_color = Color("ffb45a"); o.light_energy = 1.6; o.omni_range = 6.0; o.position = mi.position + Vector3(0, 0.3, 0.5); add_child(o)

## A vela de junco: um leque de pano creme com varas, inchada de vento.
func _vela(varas: SurfaceTool) -> void:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var p := func(u: float, k: float) -> Vector3: var l := lerpf(5.6, 3.4, k); return Vector3(10.2 - (0.25 - u) * -l - l * 0.05, 1.9 + k * 5.8 + (u - 0.2) * 0.9 * k, -1.55 - 0.55 * sin(u * PI))
	for i in 6:
		for n in 8: for q: Array in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: var k: float = (i + q[1]) / 6.0; s.set_color(Color("f0d9b0") * (0.62 + 0.30 * fmod(i * 0.61, 1.0) + 0.10 * k)); s.add_vertex(p.call((n + q[0]) / 8.0, k - 0.012 * sin((n + q[0]) / 8.0 * PI) * q[1]))
	for i in 7: var a: Vector3 = p.call(0.0, i / 6.0); var b: Vector3 = p.call(1.0, i / 6.0); _tabua(varas, (a + b) * 0.5 + Vector3(0, 0, 0.02), Vector3(absf(b.x - a.x), 0.09, 0.09))
	var m := _cor(Color(0.78, 0.60, 0.62), 1.0); m.vertex_color_use_as_albedo = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED; var mi := MeshInstance3D.new(); mi.mesh = s.commit(); mi.material_override = m; add_child(mi)

## Um barquinho dobrado: o que sobrou dos meninos de papel do copista.
func _barco(p: Vector3, k: float) -> void:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var P := [Vector3(-1, .55, 0), Vector3(1, .55, 0), Vector3(-.5, 0, 0), Vector3(.5, 0, 0), Vector3(0, .35, .38), Vector3(0, .35, -.38), Vector3(0, 1.05, 0), Vector3(-.42, .32, 0), Vector3(.42, .32, 0)]
	for f: Array in [[0, 2, 4, .95], [2, 3, 4, 1.0], [3, 1, 4, .9], [0, 5, 2, .6], [2, 5, 3, .6], [3, 5, 1, .55], [7, 8, 6, .8]]:
		for i in 3: s.set_color(Color(1.0, 0.90, 0.72) * f[3]); s.add_vertex(P[f[i]])
	var m := _cor(Color.WHITE, 1.0); m.vertex_color_use_as_albedo = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED; var mi := MeshInstance3D.new(); mi.mesh = s.commit(); mi.material_override = m; mi.position = p; mi.scale = Vector3.ONE * k; mi.rotation.y = p.x * 0.7; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); _barcos.append(mi)

func _process(dt: float) -> void:
	_t += dt
	for i in _barcos.size(): var b := _barcos[i]; b.position.z -= dt * 0.22; b.position.y = -2.18 + 0.10 * sin(_t * 1.1 + i); b.rotation.z = 0.07 * sin(_t * 0.9 + i * 2.0)

func _anima(f: Callable, de: float, ate: float, seg: float) -> void: create_tween().tween_method(f, de, ate, seg).set_trans(Tween.TRANS_SINE)

## A borracha passa nas estrelas.
func apaga(seg := 2.4) -> void: _anima(func(v: float) -> void: _ceu.set_shader_parameter("apaga", v), 0.0, 1.0, seg)

## O vulto se levanta de dentro do mar, e o ouro escurece embaixo dele.
func surge(seg := 5.0) -> void:
	_figura.visible = true; _anima(func(v: float) -> void: _vulto.set_shader_parameter("surge", v); _figura.position.y = lerpf(-60.0, 44.0, v); _ceu.set_shader_parameter("vulto", v); _mar.set_shader_parameter("sombra", v), 0.0, 1.0, seg)

## Ele se desmancha em fumaça e o dia nasce.
func amanhece(seg := 3.5) -> void:
	_anima(func(v: float) -> void: _vulto.set_shader_parameter("fuma", v); _ceu.set_shader_parameter("vulto", 1.0 - v); _mar.set_shader_parameter("sombra", 1.0 - v), 0.0, 1.0, seg * 0.7); _anima(func(v: float) -> void: _ceu.set_shader_parameter("aurora", v * 0.85); _ceu.set_shader_parameter("apaga", 1.0 - v), 0.0, 1.0, seg)
