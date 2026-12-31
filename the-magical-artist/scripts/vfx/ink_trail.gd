class_name InkTrail
extends MeshInstance3D
## Fita de pincel que segue um ponto: rastro das armas, traço da pena e tinta que voa da página.
## Os pontos são suavizados por curva, então um golpe rápido sai redondo mesmo a poucos quadros por segundo.

@export var vida := 0.35                 # segundos até cada pedaço sumir; 0 = fica para sempre
@export var max_pontos := 90
var _p := PackedVector3Array()
var _lado := PackedVector3Array()        # direção da largura; zero = de frente para a câmera
var _w := PackedFloat32Array()
var _t := PackedFloat32Array()
var _q := PackedFloat32Array()           # pressão
var _comp := PackedFloat32Array()
var _agora := 0.0
var _im := ImmediateMesh.new()
var mat := ShaderMaterial.new()
var desvanece := 0.0                     # 0..1, some o traço inteiro (pinturas)
var _some_vel := 0.0
var afila := 0.12                        # metros até a ponta afinar
var irmas: Array[InkTrail] = []         # fitas do mesmo estilo que saem na mesma chamada (InkFx.flui): esta pinta por todas
var calada := false                      # outra fita pinta por ela
var _abriu := false
var entra := 0.10                        # metros até o começo ganhar largura (fitas largas pedem mais)

func _init() -> void:
	mat.shader = preload("res://assets/shaders/brush.gdshader"); mesh = _im; material_override = mat; top_level = true; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; extra_cull_margin = 50.0

func _ready() -> void: global_transform = Transform3D.IDENTITY

## Estilos prontos: "tinta" (escura com borda azul), "luz" (branca), "corte" (sai branca da lâmina e esfria até virar tinta), "raio" (arma em voo), "sombra" (inimigos)
func estilo(nome: String) -> InkTrail:
	afila = 0.12; if Game.quem == "mae" and nome in ["tinta", "corte"]: nome = "claro_" + nome                     # a tinta da mãe do Sakray é mais clara
	match nome:
		"corte": _cores(Color(0.95, 0.985, 1.0, 1.0), Color(0.16, 0.46, 1.0), Color(0.52, 0.88, 1.0), 1.05, 0.66); mat.set_shader_parameter("esfria", 1.0)
		"luz": _cores(Color(0.93, 0.97, 1.0, 0.92), Color(0.55, 0.78, 1.0), Color(0.24, 0.50, 1.0), 1.0, 0.62)
		"tinta": _cores(Color(0.035, 0.045, 0.16, 1.0), Color(0.10, 0.22, 0.95), Color(0.45, 0.85, 1.0), 1.1, 0.42)
		"raio": _cores(Color(1.0, 1.0, 1.0, 1.0), Color(0.22, 0.52, 1.0), Color(0.60, 0.92, 1.0), 1.1, 0.40); afila = 0.9
		"claro_tinta": _cores(Color(0.14, 0.42, 0.72, 1.0), Color(0.34, 0.72, 0.98), Color(0.80, 0.97, 1.0), 1.1, 0.36)
		"claro_corte": _cores(Color(1.0, 1.0, 1.0, 1.0), Color(0.36, 0.76, 1.0), Color(0.80, 0.98, 1.0), 1.05, 0.60); mat.set_shader_parameter("esfria", 1.0)
		"sombra": _cores(Color(0.05, 0.03, 0.12, 1.0), Color(0.24, 0.10, 0.62), Color(0.62, 0.45, 1.0), 1.0, 0.55)
	return self

func _cores(n: Color, m: Color, b: Color, br: float, c: float) -> void:
	mat.set_shader_parameter("esfria", 0.0); mat.set_shader_parameter("nucleo", n); mat.set_shader_parameter("meio", m); mat.set_shader_parameter("borda", b); mat.set_shader_parameter("brilho", br); mat.set_shader_parameter("cerdas", c)

func ponto(p: Vector3, largura: float, pressao := 1.0, lado := Vector3.ZERO) -> void:
	var n := _p.size()
	if n > 0 and _p[n - 1].distance_squared_to(p) < 0.00009: return
	_comp.append(0.0 if n == 0 else _comp[n - 1] + _p[n - 1].distance_to(p)); _p.append(p); _w.append(largura); _t.append(_agora); _q.append(pressao); _lado.append(lado)
	if n >= max_pontos: _tira(1)

func _tira(k: int) -> void:
	_p = _p.slice(k); _w = _w.slice(k); _t = _t.slice(k); _q = _q.slice(k); _lado = _lado.slice(k); _comp = _comp.slice(k)

func limpa() -> void: _tira(_p.size()); _im.clear_surfaces(); desvanece = 0.0; _some_vel = 0.0

func vazio() -> bool: return _p.size() < 2

func some(seg := 0.6) -> void: _some_vel = 1.0 / maxf(seg, 0.01)

## Puxa todos os pontos para um lugar (a tinta volta para o livro).
func atrai(alvo: Vector3, k: float) -> void:
	for i in _p.size(): _p[i] = _p[i].lerp(alvo, k)

static var PASSO := 0.13 if PostFx.celular() else 0.09      # de quanto em quanto a curva ganha um ponto

func _process(dt: float) -> void:
	_agora += dt; desvanece = minf(desvanece + _some_vel * dt, 1.0)
	if vida > 0.0:
		var k := 0
		while k < _t.size() and _agora - _t[k] > vida: k += 1
		if k > 0: _tira(k)
	if calada: return
	if _im.get_surface_count() > 0: _im.clear_surfaces()
	_abriu = false; _traca(_im, self); for f in irmas: if is_instance_valid(f): f._traca(_im, self)
	if _abriu: _im.surface_end()

var _fim_v := Vector3.ZERO
func _traca(_im_: ImmediateMesh, dona: InkTrail) -> void:
	var n := _p.size(); if n < 2 or desvanece >= 1.0: return
	var cam := get_viewport().get_camera_3d()
	if cam == null: return
	var olho := cam.global_position; var total := maxf(_comp[n - 1] - _comp[0], 0.001)
	var emenda := dona._abriu; if not emenda: _im_.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); dona._abriu = true
	for i in n - 1:
		var a := _p[maxi(i - 1, 0)]; var b := _p[i]; var c := _p[i + 1]; var d := _p[mini(i + 2, n - 1)]; var sub := clampi(int(b.distance_to(c) / PASSO), 1, 7)
		for s in sub + (1 if i == n - 2 else 0):
			var u := float(s) / sub; var p := b.cubic_interpolate(c, a, d, u); var dir := (b.cubic_interpolate(c, a, d, u + 0.02) - p)
			if dir.length_squared() < 1e-10: dir = c - b
			var l := _lado[i].lerp(_lado[i + 1], u)
			if l.length_squared() < 1e-6: l = dir.cross(olho - p)
			l = l.normalized(); var comp := lerpf(_comp[i], _comp[i + 1], u); var idade := clampf((_agora - lerpf(_t[i], _t[i + 1], u)) / vida, 0.0, 1.0) if vida > 0.0 else 0.0
			var ate := (_comp[n - 1] - comp); var ini := comp - _comp[0]; var w := lerpf(_w[i], _w[i + 1], u) * 0.5 * smoothstep(0.0, entra, ini + 0.02) * (smoothstep(-0.02, afila, ate) * 0.85 + 0.15)
			if vida > 0.0: w *= 1.0 - idade * idade * 0.85
			var va := p - l * w; if emenda: emenda = false; for k: Vector3 in [dona._fim_v, va]: _im_.surface_set_color(Color.BLACK); _im_.surface_set_uv(Vector2.ZERO); _im_.surface_add_vertex(k)      # um passo sem largura até a fita seguinte
			_im_.surface_set_color(Color(maxf(idade, desvanece), lerpf(_q[i], _q[i + 1], u), clampf(ate / minf(total, 0.8), 0.0, 1.0))); _im_.surface_set_uv(Vector2(comp, 0.0)); _im_.surface_add_vertex(va)
			_im_.surface_set_color(Color(maxf(idade, desvanece), lerpf(_q[i], _q[i + 1], u), clampf(ate / minf(total, 0.8), 0.0, 1.0))); _im_.surface_set_uv(Vector2(comp, 1.0)); _im_.surface_add_vertex(p + l * w); dona._fim_v = p + l * w
