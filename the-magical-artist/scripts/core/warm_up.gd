class_name WarmUp
extends Node3D
## Esquenta os pincéis: enquanto a tela está coberta, cada efeito, bicho e arma é desenhado uma vez, bem pequeno, na frente da câmera.
## Sem isso o celular só prepara um efeito quando ele aparece, no meio do golpe, e o jogo trava. O que já foi preparado fica guardado até o jogo fechar.

const SOMBREADORES := "res://assets/shaders/"
const POR_QUADRO := 3
const LOTES := ["mundo", "ink_outline", "chao", "recorte"]      # os que o cenário desenha em lote, além dos que usam INSTANCE_CUSTOM
const CAMADA := 1 << 19                       # só o que está sendo esquentado aparece, para cada quadro custar pouco
## Texturas que só entram em cena junto com um poder.
const PINTURAS := ["res://assets/environments/veios.png", "res://assets/environments/folhas.png", "res://assets/weapons/objetos_cor.png", "res://assets/weapons/armas_cor.png", "res://assets/vfx/selo.png", "res://assets/vfx/letras.png"]
static var _guarda := {}                       # caminho ou chave -> recurso: enquanto alguém segura, o motor não joga fora o que preparou
static var _feito := false

var _passo := 0
var _total := 1

static func shader(nome: String) -> Shader:
	var a := SOMBREADORES + nome + ".gdshader"
	if not _guarda.has(a): _guarda[a] = load(a)
	return _guarda[a]

static func _nomes(pasta: String, fim: String) -> Array:
	var l := {}
	for f in DirAccess.get_files_at(pasta):
		var n := f.trim_suffix(".remap").trim_suffix(".import")
		if n.ends_with(fim): l[pasta + n] = true
	return l.keys()

func _segura(a: String) -> Resource:
	if not _guarda.has(a) and ResourceLoader.exists(a): _guarda[a] = load(a)
	return _guarda.get(a)

## Os materiais simples das cenas: cada combinação é um efeito diferente para o aparelho.
static func _simples() -> Array:
	var l: Array = []
	for k: Array in [[1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0], [1, 1, 0, 1, 0, 0], [0, 1, 1, 0, 0, 0], [0, 1, 1, 0, 1, 0], [1, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 2], [1, 1, 0, 0, 0, 3]]:
		var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.cull_mode = BaseMaterial3D.CULL_DISABLED if k[5] != 2 else BaseMaterial3D.CULL_BACK; m.vertex_color_use_as_albedo = k[0] == 1
		if k[1]: m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		if k[3]: m.no_depth_test = true
		if k[4]: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		if k[5] == 1: m.disable_fog = true
		if k[5] == 3: m.vertex_color_is_srgb = true
		l.append(m)
	return l

func aquece(cam: Camera3D) -> void:
	if _feito or DisplayServer.get_name() == "headless": queue_free(); return
	_feito = true; cam.add_child(self); var ve := cam.cull_mask; cam.cull_mask = CAMADA; position = Vector3(0, 0, -2.4); var t0 := Time.get_ticks_msec()
	var tarefas: Array[Callable] = []; var espaco: Array = []; var tela: Array = []
	for a: String in _nomes(SOMBREADORES, ".gdshader"):
		var s := _segura(a) as Shader; if s == null: continue
		(tela if s.get_mode() == Shader.MODE_CANVAS_ITEM else espaco).append(s)
	for s: Shader in espaco:
		if not s.resource_path.contains("pos_fundo"): var m := ShaderMaterial.new(); m.shader = s; tarefas.append(_placa.bind(m, s.code.contains("INSTANCE_CUSTOM") or s.resource_path.get_file().get_basename() in LOTES))
	for m: Material in _simples(): _guarda[m] = m; tarefas.append(_placa.bind(m, false))
	var cl := CanvasLayer.new(); cl.layer = -20; add_child(cl)
	for s: Shader in tela:
		if not s.resource_path.contains("pos_"): tarefas.append(_quadrinho.bind(cl, s))
	for d: Dictionary in InkWeapon.TIPOS.values(): tarefas.append(_modelo.bind(d.glb, d.tex))
	for a: String in _nomes("res://assets/creatures/", ".glb"): tarefas.append(_modelo.bind(a, a.replace(".glb", "_cor.png")))
	for a: String in PINTURAS + _nomes("res://assets/parchment/", ".png"): tarefas.append(_pintura.bind(cl, a))
	for a: String in SummonManager.IA.values() + CombatManager.TIPOS.values(): tarefas.append(_segura.bind(a))
	for a: String in _nomes("res://audio/sfx/", ".ogg"): tarefas.append(Sound._som.bind("sfx/" + a.get_file().get_basename()))
	_total = tarefas.size(); var i := 0
	while i < _total:
		var q := 0
		while i < _total and q < POR_QUADRO: tarefas[i].call(); i += 1; q += 1
		_avisa(float(i) / _total); await get_tree().process_frame
		if not is_inside_tree(): return
	for k in 6: await get_tree().process_frame
	cam.cull_mask = ve
	print("efeitos prontos: %d em %d ms" % [_total, Time.get_ticks_msec() - t0]); queue_free()

static func pronto() -> void:
	if OS.has_feature("web"): JavaScriptBridge.eval("window.jogoPronto&&window.jogoPronto(1)")
func _avisa(u: float) -> void:
	if OS.has_feature("web"): JavaScriptBridge.eval("window.jogoPronto&&window.jogoPronto(%.2f)" % (u * 0.99))

func _some(n: Node, quadros := 3) -> void:
	for k in quadros: await get_tree().process_frame
	if is_instance_valid(n): n.queue_free()

static var _malha: ArrayMesh
static func _quad() -> ArrayMesh:
	if _malha == null:
		var a := QuadMesh.new().get_mesh_arrays(); var c := PackedColorArray(); c.resize(4); c.fill(Color.WHITE); a[Mesh.ARRAY_COLOR] = c; a[Mesh.ARRAY_TEX_UV2] = a[Mesh.ARRAY_TEX_UV]
		_malha = ArrayMesh.new(); _malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return _malha

## Uma plaquinha com o efeito: sozinha e, se o efeito for usado assim, em lote.
func _placa(m: Material, lote: bool) -> void:
	var n := Node3D.new(); add_child(n); n.position = Vector3(randf_range(-0.4, 0.4), randf_range(-0.2, 0.2), 0); n.scale = Vector3.ONE * 0.03
	var a := MeshInstance3D.new(); a.mesh = _quad(); a.material_override = m; a.extra_cull_margin = 8.0; a.layers = CAMADA; n.add_child(a); _some(n, 3)
	if not lote: return
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = _quad(); mm.instance_count = 2
	for i in 2: mm.set_instance_transform(i, Transform3D.IDENTITY); mm.set_instance_color(i, Color.WHITE); mm.set_instance_custom_data(i, Color(0, 0, 0, 0))
	var b := MultiMeshInstance3D.new(); b.multimesh = mm; b.material_override = m; b.extra_cull_margin = 8.0; b.layers = CAMADA; n.add_child(b)

func _quadrinho(cl: CanvasLayer, s: Shader) -> void:
	var r := ColorRect.new(); r.size = Vector2(3, 3); var m := ShaderMaterial.new(); m.shader = s; r.material = m; cl.add_child(r); _some(r)

func _pintura(cl: CanvasLayer, a: String) -> void:
	var t := _segura(a) as Texture2D; if t == null: return
	var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.size = Vector2(3, 3); cl.add_child(r); _some(r)

## O bicho ou a arma de verdade, com ossos e contorno, do tamanho de um grão.
func _modelo(a: String, cor: String) -> void:
	var c := _segura(a) as PackedScene; if c == null: return
	var o: Node3D = c.instantiate(); add_child(o); o.scale = Vector3.ONE * 0.02; var t := _segura(cor) as Texture2D
	for m in InkMaterials.malhas(o): m.material_override = InkMaterials.vivo(t); m.extra_cull_margin = 8.0; m.layers = CAMADA
	_some(o)
