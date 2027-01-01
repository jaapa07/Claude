extends RefCounted
## As peças de tinta das páginas do deserto, montadas uma vez só com sólidos simples: flecha, arco, âncora, corrente e o Escorpião de reserva.

const GOTA := "res://assets/environments/veios.png"
static var _m := {}

static func malha(nome: String) -> ArrayMesh:
	if not _m.has(nome): var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); _faz(nome, s); s.index(); _m[nome] = _enrola(s.commit()) if nome == "sino" else s.commit()
	return _m[nome]

## O corpo do sino é feito de anéis: a tinta dá a volta nele por igual, sem listras.
static func _enrola(a: ArrayMesh) -> ArrayMesh:
	var d := MeshDataTool.new(); d.create_from_surface(a, 0); for i in d.get_vertex_count(): var v := d.get_vertex(i); d.set_vertex_uv(i, Vector2(absf(atan2(v.x, v.z)) / PI * 1.3, v.y * 0.55))
	var r := ArrayMesh.new(); d.commit_to_surface(r); return r

static func esquenta(l: Array) -> void: for n: String in l: malha(n)

## Uma peça pronta, com a tinta viva dela.
static func peca(nome: String, mats: Array[ShaderMaterial], contorno := 2.0) -> MeshInstance3D:
	var o := MeshInstance3D.new(); o.mesh = malha(nome); o.extra_cull_margin = 2.0; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := InkMaterials.vivo(load(GOTA), contorno, Color("3f86ff")); mt.set_shader_parameter("energia", 1.3); o.material_override = mt; mats.append(mt); return o

static func _e(s: SurfaceTool, m: PrimitiveMesh, p := Vector3.ZERO, giro := Vector3.ZERO, esc := Vector3.ONE) -> void: s.append_from(m, 0, Transform3D(Basis.from_euler(giro * PI / 180.0) * Basis.from_scale(esc), p))
static func _tubo(r0: float, r1: float, h: float, n := 8) -> CylinderMesh: var c := CylinderMesh.new(); c.bottom_radius = r0; c.top_radius = r1; c.height = h; c.radial_segments = n; c.rings = 1; return c
static func _bola(r := 0.5, n := 10) -> SphereMesh: var c := SphereMesh.new(); c.radius = r; c.height = r * 2.0; c.radial_segments = n; c.rings = n / 2; return c
static func _aro(d: float, f: float, n := 14) -> TorusMesh: var c := TorusMesh.new(); c.inner_radius = d; c.outer_radius = f; c.rings = n; c.ring_segments = 7; return c

## Um galho que afina por uma fila de pontos [x, y, z, raio].
static func _galho(s: SurfaceTool, l: Array) -> void:
	for i in l.size() - 1:
		var a := Vector3(l[i][0], l[i][1], l[i][2]); var b := Vector3(l[i + 1][0], l[i + 1][1], l[i + 1][2]); var d := b - a; if d.length() < 0.001: continue
		s.append_from(_tubo(l[i][3], l[i + 1][3], d.length(), 7), 0, Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())) if d.normalized().dot(Vector3.UP) > -0.999 else Basis(Vector3.RIGHT, PI), (a + b) / 2.0))
		if i > 0: _e(s, _bola(float(l[i][3]), 7), a)

static func _faz(nome: String, s: SurfaceTool) -> void:
	match nome:
		"flecha":                                                                             # ponta em +X
			_e(s, _tubo(0.022, 0.026, 0.92, 6), Vector3.ZERO, Vector3(0, 0, -90)); _e(s, _tubo(0.095, 0.0, 0.30, 4), Vector3(0.58, 0, 0), Vector3(0, 0, -90), Vector3(1, 1, 0.45)); _e(s, _tubo(0.0, 0.095, 0.10, 4), Vector3(0.38, 0, 0), Vector3(0, 0, -90), Vector3(1, 1, 0.45))
			for k in 3: var b := BoxMesh.new(); b.size = Vector3(0.24, 0.012, 0.10); var g := Basis(Vector3.RIGHT, TAU * k / 3.0); s.append_from(b, 0, Transform3D(g * Basis(Vector3.UP, 0.32), g * Vector3(-0.38, 0, 0.06)))
		"arco":                                                                               # a barriga do arco em +X, a corda atrás
			for l: float in [1.0, -1.0]: _galho(s, [[0.10, 0.0, 0, 0.060], [0.11, 0.17 * l, 0, 0.056], [0.05, 0.38 * l, 0, 0.048], [-0.07, 0.60 * l, 0, 0.038], [-0.15, 0.76 * l, 0, 0.028], [-0.12, 0.88 * l, 0, 0.018], [-0.03, 0.96 * l, 0, 0.004]]); _galho(s, [[0.10, 0.22 * l, 0, 0.040], [0.22, 0.30 * l, 0, 0.020], [0.25, 0.42 * l, 0, 0.002]])
			_e(s, _aro(0.055, 0.080, 10), Vector3(0.10, 0.10, 0), Vector3.ZERO); _e(s, _aro(0.055, 0.080, 10), Vector3(0.10, -0.10, 0), Vector3.ZERO)
		"sino":                                                                               # o gancho em y = 0, a boca embaixo (1,9 m)
			var y := [-0.16, -0.28, -0.44, -1.05, -1.55, -1.78, -1.90]; var r := [0.34, 0.50, 0.56, 0.62, 0.70, 0.80, 0.78]
			for i in y.size() - 1: _e(s, _tubo(r[i + 1], r[i], y[i] - y[i + 1], 18), Vector3(0, (y[i] + y[i + 1]) / 2.0, 0))
			for q: Array in [[-0.62, 0.55], [-1.30, 0.63], [-1.80, 0.77]]: _e(s, _aro(q[1], q[1] + 0.07, 18), Vector3(0, q[0], 0))
			_e(s, _aro(0.10, 0.17, 12), Vector3(0, -0.06, 0), Vector3(90, 0, 0)); for k in 6: var a := TAU * k / 6.0; for j in 2: _e(s, _bola(0.05, 6), Vector3(0.60 * cos(a), -0.80 - 0.20 * j, 0.60 * sin(a)))
		"ancora":                                                                             # a ponta de baixo em y = 0
			_e(s, _tubo(0.105, 0.075, 1.50, 8), Vector3(0, 0.80, 0)); _e(s, _aro(0.10, 0.175, 14), Vector3(0, 1.72, 0), Vector3(90, 0, 0)); _e(s, _tubo(0.055, 0.055, 0.92, 7), Vector3(0, 1.33, 0), Vector3(0, 0, 90)); for l: float in [1.0, -1.0]: _e(s, _bola(0.09, 8), Vector3(0.48 * l, 1.33, 0))
			_e(s, _tubo(0.0, 0.15, 0.24, 6), Vector3(0, 0.04, 0))
			for l: float in [1.0, -1.0]: _galho(s, [[0, 0.12, 0, 0.125], [0.24 * l, 0.17, 0, 0.115], [0.46 * l, 0.32, 0, 0.095], [0.60 * l, 0.53, 0, 0.070], [0.66 * l, 0.74, 0, 0.012]]); _e(s, _tubo(0.19, 0.0, 0.30, 4), Vector3(0.545 * l, 0.62, 0), Vector3(0, 0, 14.0 * l), Vector3(1, 1, 0.42))
		"corrente":                                                                           # doze elos para cima, a partir de y = 0
			for k in 12: _e(s, _aro(0.055, 0.095, 10), Vector3(0, 0.12 + k * 0.215, 0), Vector3(90, 90.0 * (k % 2), 0), Vector3(0.80, 1.0, 1.45))
		"gema": _e(s, _tubo(0.13, 0.0, 0.24, 6), Vector3(0, 0.12, 0)); _e(s, _tubo(0.0, 0.13, 0.17, 6), Vector3(0, -0.085, 0))
		"esc_corpo":                                                                          # o Escorpião de reserva: olha para +Z
			for q: Array in [[0.0, 0.30, 0.30, 0.27, 0.17, 0.26], [0.0, 0.32, 0.05, 0.31, 0.19, 0.22], [0.0, 0.31, -0.18, 0.28, 0.18, 0.20], [0.0, 0.30, -0.37, 0.21, 0.15, 0.17]]: _e(s, _bola(1.0, 12), Vector3(q[0], q[1], q[2]), Vector3.ZERO, Vector3(q[3], q[4], q[5]))
			for l: float in [1.0, -1.0]: _e(s, _bola(0.045, 7), Vector3(0.09 * l, 0.43, 0.43)); _galho(s, [[0.06 * l, 0.27, 0.52, 0.045], [0.05 * l, 0.23, 0.62, 0.005]])
		"esc_pinca":                                                                          # uma pinça, com o braço saindo da origem
			_galho(s, [[0, 0, 0, 0.055], [0.20, 0.06, 0.16, 0.060], [0.20, 0.04, 0.40, 0.055]]); _e(s, _bola(1.0, 10), Vector3(0.17, 0.05, 0.54), Vector3.ZERO, Vector3(0.115, 0.095, 0.17)); _galho(s, [[0.23, 0.05, 0.62, 0.062], [0.22, 0.05, 0.80, 0.045], [0.10, 0.05, 0.94, 0.004]]); _galho(s, [[0.10, 0.05, 0.64, 0.045], [0.06, 0.05, 0.77, 0.032], [0.07, 0.05, 0.90, 0.004]])
		"esc_gomo": _e(s, _bola(1.0, 10), Vector3(0, 0.10, 0), Vector3.ZERO, Vector3(0.105, 0.135, 0.105))
		"esc_ferrao": _e(s, _bola(1.0, 10), Vector3(0, 0.10, 0), Vector3.ZERO, Vector3(0.12, 0.14, 0.12)); _galho(s, [[0, 0.18, 0, 0.075], [0, 0.32, 0.03, 0.050], [0, 0.42, 0.13, 0.003]])
		"esc_pernas":                                                                         # as quatro de um lado (+X)
			for k in 4: var z := 0.24 - 0.17 * k; var a := 0.16 - 0.13 * k; _galho(s, [[0.20, 0.27, z, 0.040], [0.42, 0.44, z + a * 0.6, 0.034], [0.62, 0.02, z + a * 1.5, 0.006]])
