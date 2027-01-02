class_name SeaEel
extends InkEnemy
## Enguia de tinta (o mar de baixo): uma pincelada comprida que nada. Chega ondulando e dá voltas em torno dele, com um círculo roxo que se fecha: quem sai do círculo escapa do aperto, e ela se estica, tonta.

const CERCA := 1.35
const APERTO := 1.95
const N := 15
var lugar: Node3D
var casa := Vector3.ZERO
var _meio := Vector3.ZERO
var _ang := 0.0
var _gira := 1.0
var _anel: MeshInstance3D
var _rabo: MultiMeshInstance3D
var _trilha: PackedVector3Array = []
var _pausa := 1.2
var _f := randf() * TAU

func _corpo() -> void:
	var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("b45cff")); mats.append(mt); nasce_t = 0.1
	var m := MeshInstance3D.new(); m.mesh = _cabeca(); m.material_override = mt; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; modelo = m; add_child(m)
	var e := SphereMesh.new(); e.radius = 0.5; e.height = 1.0; e.radial_segments = 10; e.rings = 5; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = e; mm.instance_count = N; _rabo = MultiMeshInstance3D.new(); _rabo.multimesh = mm; _rabo.material_override = mt; _rabo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _rabo.top_level = true; _rabo.custom_aabb = AABB(Vector3.ONE * -4000.0, Vector3.ONE * 8000.0); add_child(_rabo); _rabo.global_transform = Transform3D.IDENTITY
	_anel = MeshInstance3D.new(); var t_ := TorusMesh.new(); t_.inner_radius = APERTO - 0.07; t_.outer_radius = APERTO; t_.rings = 40; t_.ring_segments = 4; _anel.mesh = t_; var k := StandardMaterial3D.new(); k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; k.albedo_color = Color("d06bff"); _anel.material_override = k; _anel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _anel.top_level = true; _anel.rotation.x = PI * 0.5; _anel.visible = false; add_child(_anel)

static var _malha: ArrayMesh
static func _cabeca() -> ArrayMesh:
	if _malha: return _malha
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 10; var s := [[0.62, 0.0, 0.0], [0.56, 0.08, 0.09], [0.34, 0.17, 0.17], [0.05, 0.25, 0.22], [-0.25, 0.20, 0.18], [-0.40, 0.0, 0.0]]
	for k in s.size(): for i in n + 1: var a := TAU * i / n; st.set_color(Color(1, 0.8, 0, 1)); st.set_uv(Vector2(float(i) / n, k * 0.15)); st.add_vertex(Vector3(s[k][0], sin(a) * s[k][1], cos(a) * s[k][2]))
	for k in s.size() - 1: for i in n: var a := k * (n + 1) + i; var b := a + n + 1; for q: int in [a, b, a + 1, a + 1, b, b + 1]: st.add_index(q)
	var i0 := s.size() * (n + 1); for p: Vector2 in [Vector2(0.15, 0.2), Vector2(-0.25, 0.62), Vector2(-0.38, 0.16)]: st.set_color(Color(1, 0.7, 0, 1)); st.set_uv(p); st.add_vertex(Vector3(p.x, p.y, 0))
	for q: int in [0, 1, 2, 0, 2, 1]: st.add_index(i0 + q)
	st.generate_normals(); _malha = st.commit(); return _malha

func chao() -> float: return global_position.y - 1.0
func centro() -> Vector3: return global_position
func ocupa() -> bool: return false
func _brota() -> void: Game.combate.fx.respingo(centro(), Vector3.UP, 2.0, 12, InkFx.SOMBRA, 0.12, 0.7)
func _desfaz() -> void:
	Sound.toca("desfaz"); var fx := Game.combate.fx; _anel.visible = false; fx.clarao(centro(), 2.6, 0.3, 1.1, 1.2); for i in range(0, N, 3): fx.respingo(_rabo.multimesh.get_instance_transform(i).origin, Vector3.UP, 3.0, 7, InkFx.SOMBRA, 0.14, 0.9)

func _entra(e: String) -> void:
	_anel.visible = e == "cerca"
	match e:
		"espera": param("energia", 0.9); _pausa = randf_range(1.0, 1.8)
		"cerca": _meio = Game.jogador.centro(); _meio.z = 0.0; var d := global_position - _meio; _ang = atan2(d.y, d.x); _gira = 1.0 if vel.cross(d).z < 0.0 else -1.0; Sound.toca("gira", -3.0, 0.7)
		"aperta": _aperta()
		"tonta": param("energia", 0.35)

func _ia(dt: float) -> void:
	var a: Vector3 = Game.jogador.centro() - global_position; a.z = 0.0; var longe := a.length() if lugar.no_canto(casa) else 99.0
	match estado:
		"espera":
			var alvo := casa + Vector3(3.0 * cos(t * 0.9), 1.2 * sin(t * 1.3), 0) if longe > 10.0 or t < _pausa else Game.jogador.centro(); var v := alvo - global_position; v.z = 0.0; var d := v.normalized(); d += Vector3(-d.y, d.x, 0) * sin(t * 6.0 + _f) * 0.7
			vel = vel.lerp(d.normalized() * ficha.velocidade * (1.0 if v.length() > 0.5 else 0.3), 1.0 - exp(-dt * 4.0)); global_position.z = move_toward(global_position.z, 0.0, dt); if t > _pausa and longe < 3.1: muda("cerca")
		"cerca":
			var u := clampf(t / CERCA, 0.0, 1.0); if t < 0.3: _meio = _meio.lerp(Game.jogador.centro(), dt * 5.0); _meio.z = 0.0
			_ang += _gira * dt * lerpf(4.5, 10.5, u); var r := lerpf(2.9, 2.05, u); var q := _meio + Vector3(cos(_ang) * r, sin(_ang) * r, 0.35 * sin(_ang * 2.0)); vel = (q - global_position) / maxf(dt, 0.001); vel = vel.limit_length(30.0)
			_anel.global_position = _meio; _anel.scale = Vector3.ONE * lerpf(1.7, 1.0, u); param("energia", 0.9 + 4.0 * u); param("flash", 0.45 * u * (0.5 + 0.5 * sin(t * 34.0))); if u >= 1.0: muda("aperta")
		"aperta": vel = vel.limit_length(7.0); if t > 0.15: muda("tonta")
		"tonta": vel = vel.lerp(Vector3(0, -0.4, 0), 1.0 - exp(-dt * 3.0)); if t > 1.7: muda("espera")

func _aperta() -> void:
	var fx := Game.combate.fx; Sound.toca("estoura", -2.0, 0.8); fx.clarao(_meio, APERTO * 2.0, 0.22, 1.3, 1.6); Game.cam.treme(0.25)
	for k in 9: var g := TAU * k / 9.0; var d := Vector3(cos(g), sin(g), 0); fx.respingo(_meio + d * APERTO, -d, 4.0, 5, [Color("f3d8ff"), Color("b43cff")], 0.10, 0.35, 0.2)
	if lugar and Game.jogador.centro().distance_to(_meio) < APERTO + 0.1: lugar.fere(ficha.dano, _meio - Vector3(0.1 * _gira, 0, 0))

func _apanhou(_d: float) -> void: if estado == "cerca" and vida > 0.0: muda("tonta")
func derruba(_seg := 1.2) -> void: if vivo() and estado != "nasce": muda("tonta")
func recebe(dano: float, dir: Vector3, forca: float) -> void: super(dano * (1.4 if estado == "tonta" else 1.0), dir, forca * 0.5)

## O corpo passa por onde a cabeça passou.
func _pose(dt: float) -> void:
	if lugar and not _morto: lugar.segura(self, 1.4, dt)
	var c := global_position; if _trilha.is_empty(): for i in 80: _trilha.append(casa + Vector3(0.06 * i, 0, 0))
	if c.distance_to(_trilha[0]) > 0.05: _trilha.insert(0, c); if _trilha.size() > 160: _trilha.resize(160)
	var d := c - _trilha[mini(3, _trilha.size() - 1)]; d.z = 0.0
	if d.length() > 0.02: var x := d.normalized(); var y := Vector3.BACK.cross(x); y = -y if y.y < 0.0 else y; modelo.basis = Basis(x, y, x.cross(y))
	var k := 0; var p := c; var passo := 0.25
	for i in N:
		var falta := passo; var q := p
		while k < _trilha.size() and falta > 0.0:
			var l := q.distance_to(_trilha[k]); if l <= falta: q = _trilha[k]; falta -= l; k += 1
			else: q = q.move_toward(_trilha[k], falta); falta = 0.0
		if falta > 0.0: q += Vector3(0.0, -falta * 0.2, 0.0)
		var v := p - q; var x := v.normalized() if v.length() > 0.01 else Vector3.RIGHT; var y := Vector3.BACK.cross(x).normalized(); var g := lerpf(0.42, 0.07, pow(float(i) / N, 1.4)) * (1.0 - _some); _rabo.multimesh.set_instance_transform(i, Transform3D(Basis(x * 0.44, y * g, x.cross(y) * g), q + y * 0.05 * sin(t * 7.0 - i * 0.8))); p = q
