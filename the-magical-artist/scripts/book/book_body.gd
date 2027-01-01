class_name BookBody
extends Node3D
## Livro mágico: flutua, folheia mostrando os desenhos, acende o traço da página escolhida e solta a luz de onde nascem os portais.

const MODELO := preload("res://assets/weapons/livro.glb")
## Ordem dos desenhos no atlas de páginas.
const PAGINAS := ["onca", "espada", "lanterna", "lanca", "defensor", "lobo", "dragao", "fenix", "mascara", "golem", "mancha_viva", "olho", "escorpiao", "arco", "ancora", "muralha", "copia", "raposa", "sino", "espadas", "armadura"]
const NO_ATLAS := 12                          # as do mundo 2 moram num segundo atlas, que só é aberto quando uma delas aparece
const ATLAS_2 := "res://assets/parchment/paginas2.png"

var visivel := 0.0                    # 0 fechado e sumido, 1 aberto
var alvo := 0.0
var luz := 0.0                        # força da luz (até 2 no golpe especial)
var alvo_luz := 0.0
var alto := 1.0                       # tamanho do facho
var tamanho := 1.0
var esq := 11
var dir := 0
var _skel: Skeleton3D
var _m := {}
var _viradas: Array = []
var _vt := 1.0
var _vd := 0.3
var _de := [0, 0]
var _facho: MeshInstance3D
var _clarao: MeshInstance3D
var _letras: MultiMeshInstance3D
var _fitas: Array[InkTrail] = []
var _tempo := 0.0
var _vazia := 0.0
var _dois := false

func _ready() -> void:
	var o: Node3D = MODELO.instantiate(); add_child(o); _skel = o.find_children("*", "Skeleton3D", true, false)[0]; var tx: Texture2D = load("res://assets/weapons/objetos_cor.png")
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 1.0
		for s in m.mesh.get_surface_count():
			var n := m.mesh.surface_get_material(s).resource_name
			if n == "objeto": m.set_surface_override_material(s, InkMaterials.toon(tx, 2.0)); continue
			var mt := ShaderMaterial.new(); mt.shader = preload("res://assets/shaders/pagina.gdshader"); mt.set_shader_parameter("paginas", preload("res://assets/parchment/paginas.png")); m.set_surface_override_material(s, mt); _m[n] = mt
	_facho = MeshInstance3D.new(); _facho.mesh = cone(0.10, 0.62, 2.4); _facho.material_override = _mat("res://assets/shaders/facho.gdshader"); _facho.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _facho.top_level = true; add_child(_facho)
	_clarao = MeshInstance3D.new(); _clarao.mesh = QuadMesh.new(); _clarao.material_override = _mat("res://assets/shaders/clarao.gdshader"); _clarao.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _clarao.top_level = true; add_child(_clarao)
	_letras = MultiMeshInstance3D.new(); var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = QuadMesh.new(); mm.instance_count = 30; var r := RandomNumberGenerator.new(); r.seed = 5
	for i in 30: mm.set_instance_transform(i, Transform3D.IDENTITY); mm.set_instance_custom_data(i, Color((i + 0.5) / 30.0, r.randf(), r.randf(), r.randf()))
	_letras.multimesh = mm; _letras.material_override = _mat("res://assets/shaders/letras.gdshader"); (_letras.material_override as ShaderMaterial).set_shader_parameter("letras", preload("res://assets/vfx/letras.png")); _letras.extra_cull_margin = 4.0; _letras.top_level = true; add_child(_letras)
	for i in 3: var f := InkTrail.new().estilo("tinta" if i != 1 else "luz"); f.vida = 0.55; f.max_pontos = 40; add_child(f); _fitas.append(f)
	visible = false; _pagina()

static func _mat(arq: String) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load(arq); return m

## Tronco de cone aberto, com UV.y da base ao topo.
static func cone(r0: float, r1: float, h: float, n := 28, k := 6) -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in k + 1:
		for i in n + 1: var a := TAU * i / n; var u := float(j) / k; var r := lerpf(r0, r1, pow(u, 0.8)); st.set_normal(Vector3(cos(a), 0, sin(a))); st.set_uv(Vector2(float(i) / n, u)); st.add_vertex(Vector3(cos(a) * r, u * h, sin(a) * r))
	for j in k:
		for i in n: var a := j * (n + 1) + i; for v: int in [a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1]: st.add_index(v)
	return st.commit()

func _pagina() -> void:
	_m.pag_e.set_shader_parameter("qual", esq); _m.pag_d.set_shader_parameter("qual", dir)

static func indice(nome: String) -> int: return PAGINAS.find(nome)

## Folheia até a página do desenho `nome`, virando `voltas` folhas.
func folheia(nome: String, voltas := 3, seg := 0.5) -> void:
	var fim := maxi(indice(nome), 0)
	if fim >= NO_ATLAS and not _dois: _dois = true; var t2: Texture2D = load(ATLAS_2); for k: String in _m: _m[k].set_shader_parameter("paginas2", t2)
	_viradas.clear(); _vazia = 0.0
	for i in voltas:
		var d := fim if i == voltas - 1 else randi() % NO_ATLAS; _viradas.append([(d + 5 + i * 3) % NO_ATLAS if i < voltas - 1 else (fim + 11) % NO_ATLAS, d, seg / voltas])
	if voltas == 0: dir = fim; esq = (fim + 11) % NO_ATLAS; _pagina()
	_vt = 1.0; _proxima()

func _proxima() -> void:
	if _viradas.is_empty(): return
	var v: Array = _viradas.pop_front(); _de = [v[0], v[1]]; _vd = v[2]; _vt = 0.0
	_m.folha_f.set_shader_parameter("qual", dir); _m.folha_v.set_shader_parameter("qual", v[0]); dir = v[1]; _m.pag_d.set_shader_parameter("qual", dir)

## O desenho deixa a página (0 = na página, 1 = papel em branco).
func esvazia(v: float) -> void: _vazia = v

func centro() -> Vector3: return global_position + Vector3(0, 0.05, 0)

func _process(dt: float) -> void:
	_tempo += dt; visivel = move_toward(visivel, 0.0 if Game.sem_livro else alvo, dt * 5.0); luz = move_toward(luz, alvo_luz, dt * 4.5); visible = visivel > 0.01
	if _vt < 1.0:
		_vt = minf(_vt + dt / _vd, 1.0)
		if _vt >= 1.0: esq = _de[0]; _m.pag_e.set_shader_parameter("qual", esq); _proxima()
	var ab := visivel * visivel * (3.0 - 2.0 * visivel); var f := (1.0 - ab) * 1.5 + 0.16; var u := _vt * _vt * (3.0 - 2.0 * _vt)
	_skel.set_bone_pose_rotation(1, Quaternion(Vector3(0, 0, 1), f)); _skel.set_bone_pose_rotation(2, Quaternion(Vector3(0, 0, 1), -f)); _skel.set_bone_pose_rotation(3, Quaternion(Vector3(0, 0, 1), lerpf(1.42, -1.42, u) * ab))
	var l := luz * ab; _m.pag_d.set_shader_parameter("acende", clampf(l, 0, 1)); _m.pag_d.set_shader_parameter("vazia", _vazia); _m.pag_e.set_shader_parameter("acende", clampf(l * 0.6, 0, 1)); _m.folha_f.set_shader_parameter("acende", clampf(l * 0.8, 0, 1)); _m.folha_v.set_shader_parameter("acende", clampf(l * 0.8, 0, 1))
	var on := l > 0.01 and is_visible_in_tree(); _facho.visible = on; _clarao.visible = on; _letras.visible = on
	if not on: return
	var c := centro(); var e := global_basis.get_scale().x; _facho.global_transform = Transform3D(Basis.from_euler(Vector3(0, _tempo * 0.6, 0)).scaled(Vector3(e, e * alto, e)), c); _facho.material_override.set_shader_parameter("forca", l * 0.62); _facho.material_override.set_shader_parameter("sobe", clampf(l * 1.4, 0, 1.2))
	_clarao.global_transform = Transform3D(Basis().scaled(Vector3.ONE * (1.1 + 0.5 * l) * e), c + Vector3(0, 0.10, 0)); _clarao.material_override.set_shader_parameter("forca", l * (0.42 + 0.05 * sin(_tempo * 21.0))); _clarao.material_override.set_shader_parameter("raios", 0.8)
	_letras.global_transform = Transform3D(Basis(), c); var ml := _letras.material_override as ShaderMaterial; ml.set_shader_parameter("forca", clampf(l, 0, 1)); ml.set_shader_parameter("alto", 1.9 * alto); ml.set_shader_parameter("raio", 0.80 * e); ml.set_shader_parameter("tam", 0.15 * e)
	for i in 3:                                             # fitas de tinta sobem enroladas na luz
		var k := fposmod(_tempo * 1.25 + i / 3.0, 1.0); var a := _tempo * 7.5 + i * TAU / 3.0
		if k < 0.04: _fitas[i].limpa()
		elif l > 0.25: _fitas[i].ponto(c + Vector3(cos(a) * (0.10 + 0.42 * k) * e, k * 1.9 * alto, sin(a) * (0.10 + 0.42 * k) * e), 0.075 * e * sin(PI * minf(k * 1.1, 1.0)), 0.9)
