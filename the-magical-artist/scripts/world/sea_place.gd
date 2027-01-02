class_name SeaPlace
extends Node3D
## O mar de baixo como um lugar (capítulos 11 e 13): quatro telas de largura e duas e meia de fundo, longe do cenário de cima, com a areia das dunas servindo de teto.
## Só existe enquanto ele está lá dentro: SandDive monta na descida e desmonta na volta. O que há nele vem da missão, nas mesmas medidas de sempre (SandDive.enche); `onde` passa para as daqui.
##
## Nadar: a direção leva para qualquer lado. Atacar pinta a arma na água, como em terra; esquivar é a arrancada, que quebra areia dura e passa pelos golpes. Sem ar ou sem forças, a areia o devolve na boca, com vida.

signal saiu_por(lado: float, devolvido: bool)
const PASTA := "res://assets/environments/mar/"
const ABAIXO := -260.0                         # quanto abaixo das dunas ele é montado
const MEIO := 32.0                             # metade da largura
const FUNDO := 18.0
const BOCA := 27.0                             # as duas bocas, a partir do meio
const LENTE := 10.8                            # distância da câmera: 6,6 m de altura na tela
const BOLHAS := 6
const FOLEGO := 9.0                            # segundos de cada bolha
const NADA := 7.4
const RASO := [Color("dff6ff"), Color("9fe0ff")]
var dono: SandDive
var ar := float(BOLHAS)
var pronto := false
var _p := Vector2.ZERO                         # x a partir do meio, y = metros abaixo do teto
var _v := Vector2.ZERO
var _t := 0.0
var _arranca := 0.0
var _pausa := 0.0
var _tonto := 0.0
var _inv := 0.0
var _fio := false
var _giro := 0.0
var _yaw := 1.5
var _rastro := 0.0
var _halo: Node3D                              # a tinta dele acende a água em volta: é o que o destaca do fundo
var _olha := Vector2.ZERO
var _cam := Vector2.ZERO
var _bolhas: Array[MeshInstance3D] = []
var _mats: Array[ShaderMaterial] = []
var _coisas: Array[Dictionary] = []
var _bichos: Array[InkEnemy] = []

# ---------------------------------------------------------------- montar
func monta(quem: SandDive, itens: Array, ja: Dictionary) -> void:
	dono = quem; name = "mar"; var luz := DirectionalLight3D.new(); luz.light_color = Color(0.80, 0.93, 1.0); luz.light_energy = 1.9; luz.shadow_enabled = false; luz.rotation_degrees = Vector3(-52, 24, 0); add_child(luz); _superficies(); _cenario(); _vida(); _bocas(); _enche(itens, ja)
	for i in BOLHAS: var e := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.085; s.height = 0.17; s.radial_segments = 10; s.rings = 5; e.mesh = s; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("dff6ff"); e.material_override = m; _solta_no(e); _bolhas.append(e)
	_halo = _brilho(Vector3.ZERO, 5.0, Color(0.10, 0.42, 0.95, 0.55))

func _solta_no(n: Node3D) -> void:
	if n is GeometryInstance3D: (n as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(n)

func _mat(nome: String, v := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load(PASTA + nome + ".gdshader"); m.set_shader_parameter("topo", global_position.y); m.set_shader_parameter("fundo", FUNDO); m.set_shader_parameter("bocas", Vector2(global_position.x - BOCA, global_position.x + BOCA))
	for k: String in v: m.set_shader_parameter(k, v[k])
	_mats.append(m); return m

## Altura da areia do fundo e do teto, a partir do topo do lugar.
static func chao(x: float, z: float) -> float: return -FUNDO + 0.55 * sin(x * 0.21 + 0.6) + 0.35 * sin(x * 0.53 + z * 0.4) + 0.045 * maxf(-z - 2.0, 0.0) * (1.0 + sin(x * 0.17 + 2.0)) + 5.0 * smoothstep(MEIO - 2.5, MEIO + 4.0, absf(x))
static func teto(x: float, z: float) -> float: return 0.22 * sin(x * 0.31 + z * 0.3) + 0.12 * sin(x * 0.83 - z * 0.5) - 7.0 * smoothstep(MEIO - 1.5, MEIO + 4.0, absf(x)) - 0.10 * maxf(-z - 4.0, 0.0) * (0.5 + 0.5 * sin(x * 0.23))

func _superficies() -> void:
	for cima: bool in [false, true]:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var nx := 84; var nz := 18; var z0 := -32.0; var z1 := 10.5
		for k in nz + 1: for i in nx + 1: var x := lerpf(-42.0, 42.0, float(i) / nx); var z := lerpf(z0, z1, float(k) / nz); st.set_color(Color(1, 1, 1, 1)); st.add_vertex(Vector3(x, teto(x, z) if cima else chao(x, z), z))
		for k in nz: for i in nx:
			var a := k * (nx + 1) + i; var b := a + nx + 1
			for q: int in ([a, b, a + 1, a + 1, b, b + 1] if cima else [a, a + 1, b, a + 1, b + 1, b]): st.add_index(q)
		st.generate_normals(); var n := MeshInstance3D.new(); n.mesh = st.commit(); n.material_override = _mat("mar_peca", {"areia": -1.0 if cima else 1.0}); _solta_no(n)
	var f := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(190, 90); f.mesh = q; f.material_override = _mat("mar_fundo"); f.position = Vector3(0, -FUNDO * 0.5, -42); _solta_no(f)

var _peca: ShaderMaterial
var _longe: ShaderMaterial
var _vulto: ShaderMaterial
## Uma peça do deserto posta na água. `fica`: 0 = no fundo, acima disso = metros abaixo do teto.
func _poe(nome: String, x: float, z: float, esc: float, yaw := 0.0, tomba := 0.0, sobe := 0.0, mt: ShaderMaterial = null, fica := 0.0) -> MeshInstance3D:
	var n := MeshInstance3D.new(); n.mesh = WorldKit.malha(nome); n.material_override = mt if mt else _peca if z > -8.0 else _longe; n.position = Vector3(x, (chao(x, z) if fica == 0.0 else -fica) + sobe, z); n.rotation = Vector3(0, deg_to_rad(yaw), deg_to_rad(tomba)); n.scale = Vector3.ONE * esc; _solta_no(n); return n

func _cenario() -> void:
	var c: Texture = load("res://assets/environments/camadas.png"); _peca = _mat("mar_peca", {"camadas": c}); _longe = _mat("mar_peca", {"camadas": c, "perto": 0.0}); _vulto = _mat("mar_peca", {"camadas": c, "perto": 0.0, "tinta": Color(0.20, 0.24, 0.42)})
	var rosa := _mat("mar_peca", {"camadas": c, "tinta": Color(1.10, 0.62, 0.82)}); var azul := _mat("mar_peca", {"camadas": c, "tinta": Color(0.50, 0.92, 1.25)})
	# ao longe: a nau de castelo deitada, a outra de pé e os portões que um dia ficaram na praia
	_poe("ds_nau_castelo", 9.0, -19.0, 1.25, 14.0, 13.0, 1.6); _poe("ds_nau_de_pe", -24.0, -21.0, 1.15, -20.0, -8.0, 5.0); _poe("ds_torii_areia", -9.0, -12.0, 1.35, 8.0, -5.0, 1.0); _poe("ds_mastro_vela", 25.0, -14.0, 1.2, 20.0, -16.0)
	# por onde ele passa: o portão, a proa partida, a ossada, as lanternas
	_poe("ds_torii_areia", -15.5, -3.2, 1.15, 0.0, 3.0, 0.9); _poe("ds_proa", 16.0, -5.4, 1.05, 10.0, 7.0, 2.3); _poe("ds_sino", 2.0, -5.0, 0.95, 24.0, -17.0, 0.5); _poe("ds_ossada", 1.5, -10.5, 0.9, 12.0, 0.0, 0.2); _poe("ds_ancora", 9.4, -1.7, 1.5, 30.0, 22.0, 0.3); _poe("ds_barco", -24.0, -4.6, 1.15, -18.0, -14.0, 0.3)
	for q: Array in [[-20.4, -1.7, 1.15, 5.0], [-10.6, -1.5, 1.15, -7.0], [-4.6, -2.6, 1.0, 11.0], [6.0, -2.2, 1.1, -5.0], [23.2, -1.9, 1.15, 7.0]]:
		_poe("lanterna_pedra", q[0], q[1], q[2], 0.0, q[3]); _brilho(Vector3(q[0], chao(q[0], q[1]) + 1.42 * q[2], q[1] + 0.5), 5.6, Color(1.0, 0.50, 0.16, 0.75)); _brilho(Vector3(q[0], chao(q[0], q[1]) + 1.42 * q[2], q[1] + 0.55), 1.1, Color(1.0, 0.85, 0.5, 0.85))
	# recifes: coral japonês em moitas, com pedra por baixo
	for q: Array in [[-27.5, -3.0, 1.0], [-7.6, -4.2, 1.15], [-1.0, -3.0, 0.8], [11.8, -3.4, 1.0], [19.8, -2.6, 0.85], [28.5, -3.4, 1.15]]:
		var x: float = q[0]; var z: float = q[1]; var e: float = q[2]; _poe("rocha_b", x, z - 0.5, 1.5 * e, x * 31.0); _poe("rocha_a", x + 1.7 * e, z + 0.3, 1.3 * e, x * 17.0)
		_poe("ds_coral_b", x - 0.3, z - 0.2, 1.05 * e, 15.0, 0.0, 1.9 * e, rosa); _poe("ds_coral", x + 1.9 * e, z, 0.95 * e, -20.0, 0.0, 0.9 * e, azul); _poe("ds_coral_c", x - 1.9 * e, z + 0.7, 1.5 * e, 10.0, 0.0, 0.1, rosa)
	# paredões nas pontas e coral de cabeça para baixo no teto
	for s: float in [-1.0, 1.0]: for k in 4: _poe("rocha_b", s * (MEIO + 0.6 - 0.5 * (k % 2)), -1.2 - 0.8 * (k % 2), 2.6, 40.0 * k, 0.0, 1.5 + 4.1 * k)
	for q: Array in [[-19.0, -4.0, 0.9], [-5.0, -5.0, 1.2], [7.5, -3.6, 1.0], [20.0, -4.6, 1.1]]: _poe("rocha_b", q[0], q[1], 1.3 * q[2], 20.0, 180.0, 0.5, null, 0.3)
	# bem na frente, só vultos baixos: dão fundura sem tapar o caminho
	for q: Array in [[-22.5, 4.3, 0.75], [-3.0, 4.6, 0.7], [13.6, 4.4, 0.8], [26.0, 4.5, 0.7]]: _poe("ds_coral_b", q[0], q[1], q[2], 0.0, 0.0, -0.4, _vulto); _poe("rocha_a", q[0] + 1.0, q[1], 1.0, 50.0, 0.0, -0.3, _vulto)

static var _tx := {}
## Luz macia ou bolha: um degradê redondo feito na hora, 64 por 64.
static func _roda(bolha := false) -> Texture2D:
	if not _tx.has(bolha):
		var g := Gradient.new(); g.offsets = PackedFloat32Array([0.0, 0.60, 0.84, 0.93, 1.0] if bolha else [0.0, 0.25, 0.55, 1.0]); g.colors = PackedColorArray([Color(1, 1, 1, 0.06), Color(1, 1, 1, 0.16), Color(1, 1, 1, 0.95), Color(1, 1, 1, 0.7), Color(1, 1, 1, 0)] if bolha else [Color(1, 1, 1, 1), Color(1, 1, 1, 0.45), Color(1, 1, 1, 0.12), Color(1, 1, 1, 0)])
		var x := GradientTexture2D.new(); x.gradient = g; x.width = 64; x.height = 64; x.fill = GradientTexture2D.FILL_RADIAL; x.fill_from = Vector2(0.5, 0.5); x.fill_to = Vector2(1.0, 0.5); _tx[bolha] = x
	return _tx[bolha]

func _bolhao(p: Vector3) -> Node3D: var h := _brilho(p, 1.5, Color(0.70, 0.95, 1.0, 1.0), true); var l := _brilho(Vector3(-0.30, 0.34, 0.02), 0.5, Color(1, 1, 1, 0.9)); remove_child(l); h.add_child(l); return h
func _brilho(p: Vector3, tam: float, cor: Color, bolha := false) -> Node3D: var h := StoryScene.quadro(_roda(bolha), Vector2.ONE * tam); var m: StandardMaterial3D = h.material_override; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = cor; m.disable_fog = true; h.position = p; add_child(h); return h

# ---------------------------------------------------------------- o que se mexe sozinho
func _bando(malha: Mesh, mt: ShaderMaterial, l: Array) -> void:          # l: [Transform3D, Color]
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = malha; mm.instance_count = l.size()
	for i in l.size(): mm.set_instance_transform(i, l[i][0]); mm.set_instance_custom_data(i, l[i][1])
	var n := MultiMeshInstance3D.new(); n.multimesh = mm; n.material_override = mt; n.custom_aabb = AABB(Vector3(-60, -40, -45), Vector3(120, 60, 70)); _solta_no(n)

func _vida() -> void:
	var r := RandomNumberGenerator.new(); r.seed = 11
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)                       # peixe: uma pincelada com rabo, olhando para +x
	var pts := [[0.50, 0.0, 0.5], [0.22, 0.17, 1.0], [-0.12, 0.13, 1.0], [-0.34, 0.03, 0.8], [-0.56, 0.19, 1.0], [-0.47, 0.0, 0.6], [-0.56, -0.17, 0.2], [-0.34, -0.03, 0.1], [-0.12, -0.12, 0.0], [0.22, -0.13, 0.0]]
	for p: Array in pts: st.set_uv(Vector2(0.5, p[2])); st.add_vertex(Vector3(p[0], p[1], 0))
	for q: int in [0, 1, 9, 1, 2, 8, 1, 8, 9, 2, 3, 7, 2, 7, 8, 3, 4, 5, 3, 5, 7, 5, 6, 7]: st.add_index(q)
	var peixe := st.commit(); var l: Array = []
	for c: Array in [[-17.0, 7.0, -5.0, 7.0, 0.30, 34, 0.55], [4.0, 5.0, -3.4, 8.0, -0.26, 30, 0.50], [19.0, 9.0, -7.0, 9.0, 0.22, 40, 0.75], [-2.0, 11.0, -13.0, 14.0, -0.13, 34, 1.1]]:
		for i in int(c[5]): var fase := 0.13 * r.randfn(0.0, 0.5); l.append([Transform3D(Basis().scaled(Vector3.ONE * float(c[6]) * r.randf_range(0.7, 1.2)), Vector3(c[0], -float(c[1]) + r.randfn(0.0, 0.65), float(c[2]) + r.randfn(0.0, 0.5))), Color(fase, float(c[3]) + r.randfn(0.0, 0.5), c[4], 0)])
	_bando(peixe, _mat("mar_vida", {"que": 0, "cor": Color(0.02, 0.05, 0.26), "borda": Color(0.30, 0.70, 1.0)}), l)
	var fita := QuadMesh.new(); fita.size = Vector2(0.34, 1.0); fita.subdivide_depth = 7; fita.center_offset = Vector3(0, 0.5, 0); l = []
	var alga := ArrayMesh.new(); var v := PackedVector3Array(); var uv := PackedVector2Array(); var ix := PackedInt32Array()
	for i in 10: var h := i / 9.0; var w := 0.17 * (1.0 - h * h) * (1.0 + 0.3 * sin(h * 20.0)) + 0.01; v.append(Vector3(-w, h, 0)); v.append(Vector3(w, h, 0)); uv.append(Vector2(0, h)); uv.append(Vector2(1, h))
	for i in 9: for q: int in [0, 1, 2, 1, 3, 2]: ix.append(i * 2 + q)
	var ar_: Array = []; ar_.resize(Mesh.ARRAY_MAX); ar_[Mesh.ARRAY_VERTEX] = v; ar_[Mesh.ARRAY_TEX_UV] = uv; ar_[Mesh.ARRAY_INDEX] = ix; alga.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, ar_)
	for c: Array in [[-29.0, -2.0], [-21.5, -5.5], [-12.8, -3.8], [-5.6, -1.4], [3.6, -3.2], [8.0, -7.0], [13.2, -1.6], [21.6, -4.0], [27.0, -1.6], [-16.0, -9.0], [0.0, -8.0], [17.0, -10.0]]:
		for i in 7: var x: float = c[0] + r.randfn(0.0, 0.7); var z: float = c[1] + r.randfn(0.0, 0.5); var h := r.randf_range(1.6, 5.2); l.append([Transform3D(Basis().scaled(Vector3(r.randf_range(0.8, 1.5), h, 1)), Vector3(x, chao(x, z) - 0.1, z)), Color(r.randf(), 0.25 * h, 0, 0)])
	_bando(alga, _mat("mar_vida", {"que": 1, "cor": Color(0.04, 0.22, 0.42), "borda": Color(0.10, 0.62, 0.85)}), l)
	var grao := QuadMesh.new(); grao.size = Vector2.ONE * 0.10; l = []; for i in 46: l.append([Transform3D(Basis(), Vector3(r.randf_range(0, 22), -r.randf_range(0, 13), r.randf_range(-7.0, 1.6))), Color(r.randf(), 0, 0, 0)])
	_bando(grao, _mat("mar_vida", {"que": 2, "borda": Color(0.25, 0.62, 1.0)}), l)

func _bocas() -> void:
	for s: float in [-1.0, 1.0]:
		var d := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 1.9; c.bottom_radius = 1.9; c.height = 0.05; c.radial_segments = 28; c.rings = 1; d.mesh = c; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("e4fbff"); m.disable_fog = true; d.material_override = m; d.position = Vector3(s * BOCA, -0.42, 0); _solta_no(d)
		var a := MeshInstance3D.new(); var t := TorusMesh.new(); t.inner_radius = 1.75; t.outer_radius = 2.35; t.rings = 32; t.ring_segments = 8; a.mesh = t; a.material_override = _mat("mar_peca", {"areia": 1.0}); a.position = d.position; _solta_no(a)
		for k in 3: var f := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(3.4 + 1.5 * k, 13.0 - 2.0 * k); q.center_offset = Vector3(0, -q.size.y * 0.5, 0); f.mesh = q; var mt := ShaderMaterial.new(); mt.shader = load(PASTA + "mar_feixe.gdshader"); mt.set_shader_parameter("forca", 0.42 - 0.10 * k); f.material_override = mt; f.position = Vector3(s * BOCA, -0.4, -0.9 - 0.7 * k); f.rotation.z = -0.07 * k * s; _solta_no(f)

# ---------------------------------------------------------------- o que a missão põe aqui
func meio() -> float: return (dono.a0 + dono.b0) * 0.5
func onde(x: float, y: float) -> Vector2: return Vector2((x - meio()) / (dono.b0 - 1.6 - meio()) * BOCA, y * FUNDO / dono.fundo)
func _no(p: Vector2) -> Vector3: return global_position + Vector3(p.x, -p.y, 0)
func _piso(x: float) -> float: return -chao(x, 0.0) - 0.95

func _enche(itens: Array, ja: Dictionary) -> void:
	for i in itens.size():
		var q: Array = itens[i]; var k: String = q[0]; if ja.has(i) or k in ["coral", "pedra"]: continue
		var c := {"que": k, "i": i, "vale": true}; var n: Node3D
		if k == "corrente":
			var a := onde(q[1], q[3]); var b := onde(q[2], q[4]); c.merge({"a": a, "b": b, "v": Vector2(q[5], q[6])}); var m := MeshInstance3D.new(); var g := QuadMesh.new(); g.size = Vector2(b.x - a.x, b.y - a.y); m.mesh = g; var mt := ShaderMaterial.new(); mt.shader = load(PASTA + "mar_corrente.gdshader"); mt.set_shader_parameter("rumo", c.v); m.material_override = mt; m.position = Vector3((a.x + b.x) * 0.5, -(a.y + b.y) * 0.5, -0.9); _solta_no(m); c.no = m; _coisas.append(c); continue
		var p := onde(q[1], q[2]); if k == "achado": p.y = _piso(p.x) + 0.15
		c.p = p
		match k:
			"concha", "achado": n = _peca_solta("ds_concha", 1.15 if k == "concha" else 1.9); _brilho_em(n, k)
			"tampao": n = _peca_solta("ds_pilar_areia", 1.0); n.scale = Vector3(1.7, 2.2, 1.5); (n as MeshInstance3D).material_override = _mat("mar_peca", {"areia": 2.0, "perto": 0.6})
			"ar": n = _bolhao(Vector3.ZERO)
			"medusa": _bicho(p); continue
		if n.get_parent() == null: _solta_no(n)
		n.position = Vector3(p.x, -p.y, -0.5 if k == "tampao" else 0.0); c.no = n; _coisas.append(c)
	for p: Vector2 in [Vector2(-18.0, 6.5), Vector2(-2.0, 12.5), Vector2(18.5, 12.0)]: var n := _bolhao(Vector3(p.x, -p.y, 0)); _coisas.append({"que": "ar", "i": -1, "vale": true, "p": p, "no": n})

func _peca_solta(nome: String, esc: float) -> MeshInstance3D: var n := MeshInstance3D.new(); n.mesh = WorldKit.malha(nome); n.material_override = _mat("mar_peca", {"camadas": load("res://assets/environments/camadas.png"), "perto": 0.0}); n.scale = Vector3.ONE * esc; return n
func _brilho_em(n: Node3D, k: String) -> void: var h := _brilho(Vector3(0, 0.15, -0.2), 1.5 if k == "concha" else 2.4, Color(0.45, 0.80, 1.0, 0.45) if k == "concha" else Color(1.0, 0.80, 0.35, 0.6)); remove_child(h); n.add_child(h); (h.material_override as StandardMaterial3D).billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED

func _bicho(p: Vector2) -> void:
	var e := SeaJelly.new(); e.tipo = "medusa"; e.lugar = self; Game.combate.add_child(e); e.global_position = _no(p); e.casa = e.global_position; Game.combate.inimigos.append(e); _bichos.append(e)
	var f: float = Game.missoes.roteiro.get("forca", {}).get("vida", 1.0) if Game.missoes else 1.0; e.vida_max *= f; e.vida *= f

func desmonta() -> void:
	pronto = false
	for e in _bichos: if is_instance_valid(e): Game.combate.tira(e); e.queue_free()
	_bichos.clear(); queue_free()

# ---------------------------------------------------------------- nadar
func poe(x: float) -> void:
	_p = Vector2(BOCA * signf(x - meio()), 1.6); _v = Vector2(0, 6.5); _t = 0.0; _cam = Vector2(_p.x, 1.6); _leva_corpo(0.0); _filma(1.0); pronto = true

func _process(dt: float) -> void:
	if not pronto or Game.menu: return
	var j := Game.jogador; _t += dt; _pausa -= dt; _tonto -= dt; _arranca -= dt; _inv -= dt; ar -= dt / FOLEGO
	var q := Game.direcao() if _tonto <= 0.0 else Vector2.ZERO; if Input.is_action_pressed("pular") and _tonto <= 0.0: q.y = -1.0
	if q.length() > 1.0: q = q.normalized()
	if Input.is_action_just_pressed("esquivar") and _pausa <= 0.0 and _tonto <= 0.0:
		var r := q if q.length() > 0.3 else Vector2(j.lado, 0); j.ag.solta(); _v = r.normalized() * 15.0; _arranca = 0.34; _pausa = 0.60; _fio = false; Sound.toca("esquiva", -2.0, 0.7); Game.combate.fx.respingo(_no(_p), Vector3(-r.x, r.y, 0), 3.4, 12, RASO, 0.10, 0.6)
	j.ag.comanda(Input.is_action_just_pressed("atacar") and _tonto <= 0.0, false, Input.is_action_pressed("defender") and _tonto <= 0.0)
	var luta: bool = not j.ag.parada(); var leva := Vector2.ZERO
	for c in _coisas: if c.que == "corrente" and _p.x > c.a.x and _p.x < c.b.x and _p.y > c.a.y and _p.y < c.b.y: leva += c.v
	var quer := q * NADA * (0.55 if luta else 1.0) + leva
	if luta and j.ag == j.arma: quer += _busca()
	_v = _v.move_toward(quer, dt * ((11.0 if _arranca > 0.0 else 24.0) if quer != Vector2.ZERO else 9.0)); if q == Vector2.ZERO and not luta: _v.y -= dt * 0.5
	_p += _v * dt; _parede(); _toca(); if absf(_v.x) > 0.6 and not luta: j.lado = signf(_v.x)
	_leva_corpo(dt); _filma(1.0 - exp(-dt * 4.0)); var e := _no(_p); for m in _mats: m.set_shader_parameter("ele", e)
	_rastro -= dt * (0.5 + _v.length() * 0.35); if _rastro <= 0.0: _rastro = 0.5; Game.combate.fx.respingo(e + Vector3(-0.5 * j.lado, 0.1, 0.1), Vector3.UP, 1.3, 2, RASO, 0.07, 1.0, 0.3)
	for i in BOLHAS: var b := _bolhas[i]; var u := clampf(ar - i, 0.0, 1.0); var g := _t * 1.1 + TAU * i / BOLHAS; b.visible = u > 0.02; b.global_position = e + Vector3(cos(g) * 1.0, sin(g) * 0.88, 0.3); b.scale = Vector3.ONE * (0.35 + 0.65 * u) * (1.0 + (0.35 * sin(_t * 14.0) if ar < 1.5 else 0.0))
	if _t > 6.0 and _t - dt <= 6.0: Game.hud.tira_dica()
	elif _t > 2.4 and _t - dt <= 2.4: Game.hud.dica("atacar", "Pinta o golpe na água")
	if ar <= 0.0: _devolve()
	elif na_boca() and _p.y < 1.25 and _t > 1.0: pronto = false; saiu_por.emit(signf(_p.x), false)

func na_boca() -> bool: return absf(absf(_p.x) - BOCA) < 1.5
## Com a arma na mão, a água o puxa um pouco para perto do alvo, na altura certa também.
func _busca() -> Vector2:
	var j := Game.jogador; var a := Game.combate.alvo_de(j.global_position, j.lado, 5.0); if a == null or _arranca > 0.0: return Vector2.ZERO
	var d := a.centro() - _no(_p); var v := Vector2(d.x, -d.y); return v.normalized() * clampf((v.length() - a.raio - 1.1) * 4.0, 0.0, 6.0)

func _parede() -> void:
	if absf(_p.x) > MEIO - 2.4: _p.x = (MEIO - 2.4) * signf(_p.x); _v.x *= -0.2
	var cima := 0.9 if na_boca() else 1.7; if _p.y < cima: _p.y = cima; _v.y = maxf(_v.y, 0.0)
	var baixo := _piso(_p.x); if _p.y > baixo: _p.y = baixo; _v.y = minf(_v.y, 0.0)

func _leva_corpo(dt: float) -> void:
	var j := Game.jogador; j.global_position = _no(_p) - Vector3(0, 0.85, 0); var c: Node3D = j.corpo; var luta: bool = dt > 0.0 and not j.ag.parada()
	var giro := clampf(atan2(-_v.y, absf(_v.x) + 0.6), -1.25, 1.25) * clampf(_v.length() / 3.0, 0.0, 1.0) * (0.25 if luta else 1.0); _giro = lerp_angle(_giro, giro, 1.0 - exp(-dt * 9.0)); _yaw = lerp_angle(_yaw, (PI * 0.5 if not luta else 0.95) * j.lado, 1.0 - exp(-dt * 11.0))
	var ba := Basis(Vector3.BACK, _giro * j.lado) * Basis(Vector3.UP, _yaw); c.transform = Transform3D(ba, Vector3(0, 0.85, 0) - ba * Vector3(0, 0.85, 0)); j.velocity = Vector3.ZERO; _halo.position = Vector3(_p.x, -_p.y, -1.0)

## A câmera é só dele aqui: vai um pouco à frente e nunca passa do teto nem do fundo.
func _filma(k: float) -> void:
	_olha = _olha.lerp(Vector2(Game.jogador.lado * 1.7, 0) + _v * 0.13, k * 0.5); var asp := get_viewport().get_visible_rect().size; var d := LENTE * clampf(1.9 / maxf(asp.x / maxf(asp.y, 1.0), 0.5), 1.0, 1.8); var h := d * 0.3057
	var fala := Game.hud.voz != null and Game.hud.voz.ocupada(); _cam = _cam.lerp(_p + _olha - Vector2(0, 1.0 if fala else 0.0), k)      # enquanto alguém fala, ele fica abaixo da faixa do texto
	_cam.x = clampf(_cam.x, -MEIO + h * 1.6, MEIO - h * 1.6); _cam.y = clampf(_cam.y, h - 2.4, FUNDO - h + 1.6); var o := _no(_cam)
	var r := Game.cam; r.quer_cena = true; r._cena = 1.0; r._cena_t = Transform3D(Basis(), o + Vector3(0, 0, d)); r._cena_fov = CameraRig.FOV; r._cena_foco = d

# ---------------------------------------------------------------- encontros
func _toca() -> void:
	var fx := Game.combate.fx
	for c in _coisas:
		if c.get("volta", INF) < _t: c.vale = true; c.volta = INF; c.no.visible = true
		if not c.vale or c.que == "corrente": continue
		var n: Node3D = c.no; var p: Vector2 = c.p; var l := _p.distance_to(p); if c.que in ["concha", "achado"]: n.rotation.y = _t * 1.2; n.position.y = -p.y + 0.12 * sin(_t * 2.0 + p.x)
		match c.que:
			"concha": if l < 1.25: c.vale = false; n.queue_free(); dono.tem[c.i] = true; dono.conchas += 1; ar = minf(ar + 1.0, BOLHAS); Sound.toca("concha", -2.0, 1.0 + 0.08 * dono.conchas); fx.clarao(_no(p), 2.0, 0.4, 0.9, 1.0); Game.jogador.tinta.soma(20.0); dono.pegou.emit(dono.conchas)
			"achado": if l < 1.5: c.vale = false; n.queue_free(); dono.tem[c.i] = true; Sound.toca("premio"); fx.clarao(_no(p), 3.0, 0.6, 1.1, 1.3); dono.pegou.emit(-1)
			"ar": if l < 1.25 and ar < BOLHAS - 0.6: c.vale = false; n.visible = false; ar = float(BOLHAS); Sound.toca("pingo_alto", 0.0, 0.8); fx.respingo(_no(p), Vector3.UP, 2.6, 14, RASO, 0.10, 0.8); c.volta = _t + 9.0
			"tampao":
				if absf(_p.x - p.x) < 1.75 and absf(_p.y - p.y) < 4.3:
					if _arranca > 0.0: c.vale = false; n.queue_free(); dono.tem[c.i] = true; Sound.toca("quebra_vaso", 0.0, 0.7); Game.cam.treme(0.35); for k in 3: fx.respingo(_no(p + Vector2(0, 2.4 * (k - 1))), Vector3(signf(_v.x), 0.4, 0), 5.0, 14, [Color("c99a5e"), Color("f0d6a4"), Color("8a6a58")], 0.2, 0.9)
					else: _p.x = p.x + 1.75 * signf(_p.x - p.x); _v.x *= -0.3

## Um golpe do mar chega nele. A arrancada passa por dentro; a arma girando defende, e na hora certa deixa a medusa tonta.
func fere(dano: float, de: Vector3) -> void:
	var j := Game.jogador; if not pronto or _inv > 0.0: return
	if _arranca > 0.0:
		if not _fio: _fio = true; j._por_um_fio(de)
		return
	var f: Dictionary = Game.missoes.roteiro.get("forca", {}) if Game.missoes else {}; dano *= float(f.get("dano", 1.0)); var fx := Game.combate.fx
	if j.arma.guardando():
		if j.arma.t < 0.24: j.tinta.soma(12.0); j.soma_brilho(16.0); Game.congela(0.11); fx.clarao(j.arma.global_position, 2.8, 0.3, 1.5, 1.6); Sound.toca("aparada"); for e in _bichos: if is_instance_valid(e) and e.vivo() and e.centro().distance_to(de) < 0.5: e.derruba()
		else: fx.clarao(j.arma.global_position, 1.5, 0.18); Sound.toca("bloqueio"); j.tinta.soma(-6.0)
		return
	var d := _no(_p) - de; var v := Vector2(d.x, -d.y); _v = (v.normalized() if v.length() > 0.1 else Vector2(-j.lado, 0)) * 9.0; _tonto = 0.45; _inv = 1.1; ar -= 0.5; j.ag.solta(); j._pisca = 0.9; j.corpo.rosto("grito"); get_tree().create_timer(0.6, false).timeout.connect(func() -> void: j.corpo.rosto("normal"))
	Game.combate.traco.quebra(); Game.congela(0.08); Game.cam.treme(0.55); fx.respingo(_no(_p), Vector3(signf(_v.x), 0.6, 0.3), 5.0, 18, InkFx.SOMBRA, 0.13); Sound.toca("dano")
	if dano >= j.vida - 1.0: j.vida = 1.0; Game.mudou.emit(); _devolve()                       # aqui ninguém cai: a areia o leva para cima
	else: j._perde(dano)

func _devolve() -> void:
	if not pronto: return
	pronto = false; Sound.toca("puxa_ar"); var j := Game.jogador; j.ag.solta(); j.vida = maxf(j.vida, Game.dados.vida_max * 0.35); Game.mudou.emit()
	var s := -1.0 if _p.x < 0.0 else 1.0; var de := _no(_p) - Vector3(0, 0.85, 0); var tw := create_tween().set_trans(Tween.TRANS_SINE); tw.tween_method(func(u: float) -> void: j.global_position = de + Vector3(0, 2.5 * u, 0), 0.0, 1.0, 0.6); await tw.finished
	saiu_por.emit(s, true)

# ---------------------------------------------------------------- para o robô: para onde nadar agora
func rumo(quer_sair: float) -> Vector2:
	if not pronto: return Vector2.ZERO
	var alvo := Vector2(BOCA * quer_sair, 0.0); var perto := INF
	for e in _bichos: if is_instance_valid(e) and e.vivo(): var q := Vector2(e.global_position.x - global_position.x, global_position.y - e.global_position.y); if q.distance_to(_p) < 6.0: return (q - _p).normalized() * (1.0 if e.estado != "aviso" else -1.0)
	for c in _coisas: if c.vale and c.que in ["concha", "achado"] and absf(c.p.x - _p.x) < perto and (c.p.x - _p.x) * quer_sair > -5.0: perto = absf(c.p.x - _p.x); alvo = c.p
	if ar < 2.0: for c in _coisas: if c.vale and c.que == "ar" and absf(c.p.x - _p.x) < 12.0: alvo = c.p
	if absf(alvo.x - _p.x) > 1.2: alvo.y = maxf(alvo.y, 4.0)
	return (alvo - _p).normalized()
func pede_arrancada() -> bool: return _coisas.any(func(c: Dictionary) -> bool: return c.vale and c.que == "tampao" and absf(c.p.x - _p.x) < 3.2 and absf(c.p.y - _p.y) < 4.6)
func pede_golpe() -> bool: return _bichos.any(func(e: Variant) -> bool: return is_instance_valid(e) and e.vivo() and e.global_position.distance_to(_no(_p)) < 3.4)
