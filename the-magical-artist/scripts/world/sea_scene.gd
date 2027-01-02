class_name SeaScene
extends RefCounted
## O cenário do mar de baixo: areia, teto, naufrágios, corais, algas, cardumes e luz. O que vai onde está em data/mar.json.
## As peças são as do deserto com menos triângulos (tools/arte/mar_leve.gd).

const PASTA := "res://assets/environments/mar/"
static var _malhas := {}
static var _tx := {}
var m: SeaPlace
var camadas: Texture
var peca: ShaderMaterial
var longe: ShaderMaterial
var vulto: ShaderMaterial
var rosa: ShaderMaterial
var azul: ShaderMaterial

static func malha(nome: String) -> Mesh:
	if not _malhas.has(nome): var a := PASTA + "pecas/" + nome + ".res"; _malhas[nome] = load(a) if ResourceLoader.exists(a) else WorldKit.malha(nome)
	return _malhas[nome]
static var _dados := {}
static func dados(braco: String) -> Dictionary:
	if _dados.is_empty(): _dados = JSON.parse_string(FileAccess.get_file_as_string("res://data/mar.json"))
	return _dados[braco]
static func _quadro() -> void: await (Engine.get_main_loop() as SceneTree).process_frame
## Uma de cada coisa que só existe no mar, para o WarmUp desenhar antes: no mergulho nada pode aparecer pela primeira vez.
static func amostras() -> Array[GeometryInstance3D]:
	var l: Array[GeometryInstance3D] = [quadro(1.0, Color.WHITE), quadro(1.0, Color.WHITE, true)]; var b := quadro(1.0, Color.WHITE); (b.material_override as StandardMaterial3D).billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED; l.append(b)
	var claro := StandardMaterial3D.new(); claro.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; claro.disable_fog = true; var liso := StandardMaterial3D.new(); liso.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; var risco := liso.duplicate() as StandardMaterial3D; risco.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	for o: Material in [claro, liso, risco]: var n := MeshInstance3D.new(); n.mesh = BoxMesh.new(); n.material_override = o; l.append(n)
	var vivo := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("b45cff")); for me: Mesh in [SeaJelly.malha(), SeaBlade.malha(), SeaEel._cabeca()]: var n := MeshInstance3D.new(); n.mesh = me; n.material_override = vivo; l.append(n)
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = SphereMesh.new(); mm.instance_count = 1; var r := MultiMeshInstance3D.new(); r.multimesh = mm; r.material_override = vivo; l.append(r)
	for k in 2: l.append(SeaTasks.letra("A", k))
	return l

func _init(lugar: SeaPlace) -> void:
	m = lugar; camadas = load("res://assets/environments/camadas.png"); peca = tinta(Color.WHITE, 1.0); longe = tinta(Color.WHITE); vulto = tinta(Color(0.20, 0.24, 0.42)); rosa = tinta(Color(1.10, 0.62, 0.82), 1.0); azul = tinta(Color(0.50, 0.92, 1.25), 1.0)

func tinta(cor: Color, perto := 0.0, mais := {}) -> ShaderMaterial: var d := {"camadas": camadas, "perto": perto, "tinta": cor}; d.merge(mais); return mat("mar_peca", d)
func mat(nome: String, v := {}) -> ShaderMaterial:
	var o := ShaderMaterial.new(); o.shader = load(PASTA + nome + ".gdshader"); o.set_shader_parameter("topo", m.global_position.y); o.set_shader_parameter("fundo", m.fundo); o.set_shader_parameter("bocas", Vector2(m.global_position.x - m.boca, m.global_position.x + m.boca))
	for k: String in v: o.set_shader_parameter(k, v[k])
	m.mats.append(o); return o

func poe(nome: String, x: float, z: float, esc: float, vira := 0.0, tomba := 0.0, sobe := 0.0, mt: ShaderMaterial = null, no_teto := false) -> MeshInstance3D:
	var n := MeshInstance3D.new(); n.mesh = malha(nome); n.material_override = mt if mt else peca if z > -8.0 else longe; n.position = Vector3(x, (-0.3 if no_teto else m.chao(x, z)) + sobe, z); n.rotation = Vector3(0, deg_to_rad(vira), deg_to_rad(tomba)); n.scale = Vector3.ONE * esc; return solta(n)
func solta(n: Node3D) -> Node3D:
	if n is GeometryInstance3D: (n as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	m.add_child(n); return n

func monta(d: Dictionary) -> void:
	_superficies(); await _quadro()
	for q: Array in d.pecas: poe(q[0], q[1], q[2], q[3], q[4], q[5], q[6])
	await _quadro()
	for q: Array in d.lanternas: lanterna(q[0], q[1], q[2], q[3], true)
	for q: Array in d.recifes:
		var x: float = q[0]; var z: float = q[1]; var e: float = q[2]; poe("rocha_b", x, z - 0.5, 1.5 * e, x * 31.0); poe("rocha_a", x + 1.7 * e, z + 0.3, 1.3 * e, x * 17.0)
		poe("ds_coral_b", x - 0.3, z - 0.2, 1.05 * e, 15.0, 0.0, 1.9 * e, rosa); poe("ds_coral", x + 1.9 * e, z, 0.95 * e, -20.0, 0.0, 0.9 * e, azul); poe("ds_coral_c", x - 1.9 * e, z + 0.7, 1.5 * e, 10.0, 0.0, 0.1, rosa)
	await _quadro()
	for s: float in [-1.0, 1.0]: for k in int(m.fundo / 4.3): poe("rocha_b", s * (m.meio + 0.6 - 0.5 * (k % 2)), -1.2 - 0.8 * (k % 2), 2.6, 40.0 * k, 0.0, 1.5 + 4.1 * k)
	for q: Array in d.teto: poe("rocha_b", q[0], q[1], 1.3 * float(q[2]), 20.0, 180.0, 0.2, null, true)
	for q: Array in d.frente: poe("ds_coral_b", q[0], q[1], q[2], 0.0, 0.0, -0.4, vulto); poe("rocha_a", float(q[0]) + 1.0, q[1], 1.0, 50.0, 0.0, -0.3, vulto)
	await _quadro(); _vida(d); await _quadro(); _bocas(); await _quadro()

## Devolve {no, mat, luz}: quem a acende é `acende`.
func lanterna(x: float, z: float, esc: float, tomba: float, acesa: bool) -> Dictionary:
	var mt := peca if acesa else tinta(Color(0.55, 0.60, 0.85), 0.3, {"lume": 0.0}); var n := poe("lanterna_pedra", x, z, esc, 0.0, tomba, 0.0, mt); var o := {"no": n, "mat": mt, "p": Vector3(x, m.chao(x, z) + 1.42 * esc, z + 0.5), "x": x}
	if acesa: acende(o)
	return o
func acende(o: Dictionary) -> void:
	(o.mat as ShaderMaterial).set_shader_parameter("lume", 1.0); if o.mat != peca: o.mat.set_shader_parameter("tinta", Color.WHITE)
	brilho(o.p, 5.6, Color(1.0, 0.50, 0.16, 0.75)); brilho(o.p + Vector3(0, 0, 0.05), 1.1, Color(1.0, 0.85, 0.5, 0.85))

func _superficies() -> void:
	var larg := m.meio + 10.0
	for cima: bool in [false, true]:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var nx := int(larg * 1.5); var nz := 12
		for k in nz + 1: for i in nx + 1: var x := lerpf(-larg, larg, float(i) / nx); var z := lerpf(10.5, -32.0, pow(float(k) / nz, 1.3)); st.set_color(Color.WHITE); st.add_vertex(Vector3(x, m.teto(x, z) if cima else m.chao(x, z), z))
		for k in nz: for i in nx:
			var a := k * (nx + 1) + i; var b := a + nx + 1
			for q: int in ([a, a + 1, b, a + 1, b + 1, b] if cima else [a, b, a + 1, a + 1, b, b + 1]): st.add_index(q)
		st.generate_normals(); var n := MeshInstance3D.new(); n.mesh = st.commit(); n.material_override = mat("mar_peca", {"areia": -1.0 if cima else 1.0}); solta(n)
	var f := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(190, 90); f.mesh = q; f.material_override = mat("mar_fundo"); f.position = Vector3(0, -m.fundo * 0.5, -42); solta(f)

# ---------------------------------------------------------------- luz macia e bolhas
static func _roda(bolha := false) -> Texture2D:
	if not _tx.has(bolha):
		var g := Gradient.new(); g.offsets = PackedFloat32Array([0.0, 0.60, 0.84, 0.93, 1.0] if bolha else [0.0, 0.25, 0.55, 1.0]); g.colors = PackedColorArray([Color(1, 1, 1, 0.06), Color(1, 1, 1, 0.16), Color(1, 1, 1, 0.95), Color(1, 1, 1, 0.7), Color(1, 1, 1, 0)] if bolha else [Color(1, 1, 1, 1), Color(1, 1, 1, 0.45), Color(1, 1, 1, 0.12), Color(1, 1, 1, 0)])
		var x := GradientTexture2D.new(); x.gradient = g; x.width = 64; x.height = 64; x.fill = GradientTexture2D.FILL_RADIAL; x.fill_from = Vector2(0.5, 0.5); x.fill_to = Vector2(1.0, 0.5); _tx[bolha] = x
	return _tx[bolha]
static func quadro(tam: float, cor: Color, bolha := false) -> MeshInstance3D: var h := StoryScene.quadro(_roda(bolha), Vector2.ONE * tam); var o: StandardMaterial3D = h.material_override; o.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; o.albedo_color = cor; o.disable_fog = true; return h
func brilho(p: Vector3, tam: float, cor: Color) -> Node3D: var h := quadro(tam, cor); h.position = p; return solta(h)
func bolhao(p: Vector3) -> Node3D: var h := quadro(1.5, Color(0.70, 0.95, 1.0, 1.0), true); var l := quadro(0.5, Color(1, 1, 1, 0.9)); l.position = Vector3(-0.30, 0.34, 0.02); h.add_child(l); h.position = p; return solta(h)

# ---------------------------------------------------------------- o que se mexe sozinho
func bando(me: Mesh, mt: ShaderMaterial, l: Array) -> MultiMeshInstance3D:          # l: [Transform3D, Color]
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = me; mm.instance_count = l.size()
	for i in l.size(): mm.set_instance_transform(i, l[i][0]); mm.set_instance_custom_data(i, l[i][1])
	var n := MultiMeshInstance3D.new(); n.multimesh = mm; n.material_override = mt; n.custom_aabb = AABB(Vector3(-60, -40, -45), Vector3(120, 60, 70)); solta(n); return n

## Peixe: uma pincelada com rabo, olhando para +x.
static func peixe() -> Mesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var pts := [[0.50, 0.0, 0.5], [0.22, 0.17, 1.0], [-0.12, 0.13, 1.0], [-0.34, 0.03, 0.8], [-0.56, 0.19, 1.0], [-0.47, 0.0, 0.6], [-0.56, -0.17, 0.2], [-0.34, -0.03, 0.1], [-0.12, -0.12, 0.0], [0.22, -0.13, 0.0]]
	for p: Array in pts: st.set_uv(Vector2(0.5, p[2])); st.add_vertex(Vector3(p[0], p[1], 0))
	for q: int in [0, 1, 9, 1, 2, 8, 1, 8, 9, 2, 3, 7, 2, 7, 8, 3, 4, 5, 3, 5, 7, 5, 6, 7]: st.add_index(q)
	return st.commit()

func _vida(d: Dictionary) -> void:
	var r := RandomNumberGenerator.new(); r.seed = 11; var l: Array = []
	for c: Array in d.cardumes:
		for i in int(c[5]): l.append([Transform3D(Basis().scaled(Vector3.ONE * float(c[6]) * r.randf_range(0.7, 1.2)), Vector3(c[0], -float(c[1]) + r.randfn(0.0, 0.65), float(c[2]) + r.randfn(0.0, 0.5))), Color(0.13 * r.randfn(0.0, 0.5), float(c[3]) + r.randfn(0.0, 0.5), c[4], 0)])
	bando(peixe(), mat("mar_vida", {"que": 0, "cor": Color(0.02, 0.05, 0.26), "borda": Color(0.30, 0.70, 1.0)}), l); l = []
	var alga := ArrayMesh.new(); var v := PackedVector3Array(); var uv := PackedVector2Array(); var ix := PackedInt32Array()
	for i in 10: var h := i / 9.0; var w := 0.17 * (1.0 - h * h) * (1.0 + 0.3 * sin(h * 20.0)) + 0.01; v.append(Vector3(-w, h, 0)); v.append(Vector3(w, h, 0)); uv.append(Vector2(0, h)); uv.append(Vector2(1, h))
	for i in 9: for q: int in [0, 1, 2, 1, 3, 2]: ix.append(i * 2 + q)
	var b: Array = []; b.resize(Mesh.ARRAY_MAX); b[Mesh.ARRAY_VERTEX] = v; b[Mesh.ARRAY_TEX_UV] = uv; b[Mesh.ARRAY_INDEX] = ix; alga.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, b)
	for c: Array in d.algas:
		for i in 7: var x: float = c[0] + r.randfn(0.0, 0.7); var z: float = c[1] + r.randfn(0.0, 0.5); var h := r.randf_range(1.6, 5.2); l.append([Transform3D(Basis().scaled(Vector3(r.randf_range(0.8, 1.5), h, 1)), Vector3(x, m.chao(x, z) - 0.1, z)), Color(r.randf(), 0.25 * h, 0, 0)])
	bando(alga, mat("mar_vida", {"que": 1, "cor": Color(0.04, 0.22, 0.42), "borda": Color(0.10, 0.62, 0.85)}), l); l = []
	var grao := QuadMesh.new(); grao.size = Vector2.ONE * 0.10; for i in 46: l.append([Transform3D(Basis(), Vector3(r.randf_range(0, 22), -r.randf_range(0, 13), r.randf_range(-7.0, 1.6))), Color(r.randf(), 0, 0, 0)])
	bando(grao, mat("mar_vida", {"que": 2, "borda": Color(0.25, 0.62, 1.0)}), l)

func _bocas() -> void:
	for s: float in [-1.0, 1.0]:
		var d := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 1.9; c.bottom_radius = 1.9; c.height = 0.05; c.radial_segments = 24; c.rings = 1; d.mesh = c; var o := StandardMaterial3D.new(); o.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; o.albedo_color = Color("e4fbff"); o.disable_fog = true; d.material_override = o; d.position = Vector3(s * m.boca, -0.42, 0); solta(d)
		var a := MeshInstance3D.new(); var t := TorusMesh.new(); t.inner_radius = 1.75; t.outer_radius = 2.35; t.rings = 24; t.ring_segments = 6; a.mesh = t; a.material_override = mat("mar_peca", {"areia": 1.0}); a.position = d.position; solta(a)
		for k in 3: var f := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(3.4 + 1.5 * k, minf(13.0, m.fundo * 0.8) - 2.0 * k); q.center_offset = Vector3(0, -q.size.y * 0.5, 0); f.mesh = q; var mt := ShaderMaterial.new(); mt.shader = load(PASTA + "mar_feixe.gdshader"); mt.set_shader_parameter("forca", 0.42 - 0.10 * k); f.material_override = mt; f.position = Vector3(s * m.boca, -0.4, -0.9 - 0.7 * k); f.rotation.z = -0.07 * k * s; solta(f)
