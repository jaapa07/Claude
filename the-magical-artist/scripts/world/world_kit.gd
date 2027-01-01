class_name WorldKit
## Peças do cenário: carrega cada GLB uma vez e devolve instâncias já com os materiais do mundo.

const PASTA := "res://assets/environments/pecas/"
static var _malhas := {}
static var _mats := {}
static var _luzes := {}
static var _pinturas := {}

static func material(quadro := false) -> ShaderMaterial:
	if not _mats.has(quadro):
		var m := ShaderMaterial.new()
		m.shader = load("res://assets/shaders/mundo.gdshader")
		m.set_shader_parameter("camadas", load("res://assets/environments/camadas.png"))
		if quadro:
			m.set_shader_parameter("e_quadro", true)
			m.set_shader_parameter("quadros", load("res://assets/parchment/paginas.png"))
		var c := ShaderMaterial.new()
		c.shader = load("res://assets/shaders/ink_outline.gdshader")
		c.set_shader_parameter("do_mundo", true)
		c.set_shader_parameter("largura", 1.9)
		c.set_shader_parameter("cor", Color(0.075, 0.05, 0.13))
		c.set_shader_parameter("cor_da_peca", 0.0)
		m.next_pass = c
		_mats[quadro] = m
	return _mats[quadro]

static func malha(nome: String) -> Mesh:
	if not _malhas.has(nome):
		var n: Node = load(PASTA + nome + ".glb").instantiate()
		var mi: MeshInstance3D = n.find_children("*", "MeshInstance3D", true, false)[0]
		var me: Mesh = mi.mesh
		for i in me.get_surface_count():
			me.surface_set_material(i, material(i == 1) if "mascaras" not in me.surface_get_name(i) else mascaras())
		_malhas[nome] = me
		n.free()
	return _malhas[nome]

static func existe(nome: String) -> bool:
	return ResourceLoader.exists(PASTA + nome + ".glb")

## Lanternas e janelas acesas da peça: [x, y, z, raio].
static func luzes(nome: String) -> Array:
	if _luzes.is_empty():
		_luzes = JSON.parse_string(FileAccess.get_file_as_string("res://data/luzes.json"))
		if FileAccess.file_exists("res://data/luzes_deserto.json"): _luzes.merge(JSON.parse_string(FileAccess.get_file_as_string("res://data/luzes_deserto.json")))
	return _luzes.get(nome, [])

## As máscaras da festa do capítulo 4: o mesmo material dos quadros, com outro atlas.
static func mascaras() -> ShaderMaterial:
	if not _mats.has("mascaras"): var m: ShaderMaterial = material(true).duplicate(); m.set_shader_parameter("quadros", load("res://assets/environments/mascaras.webp")); m.set_shader_parameter("claro", 0.95); _mats["mascaras"] = m
	return _mats["mascaras"]
static func sem_traco(nome: String) -> ShaderMaterial:
	var b := pintado(nome); var k := "longe_" + (nome if b else "")
	if not _mats.has(k): var m: ShaderMaterial = (b if b else material()).duplicate(); m.next_pass = null; _mats[k] = m
	return _mats[k]

## No reino do gelo: a mesma peça com neve no que olha para cima, e a camada "grama" virada em gelo.
static func nevado(nome: String, variante := 0, sem := false) -> ShaderMaterial:
	var b := pintado(nome, variante); var k := "neve_%s_%s" % [nome if b else "", b.get_instance_id() if b else 0] + ("_longe" if sem else "")
	if not _mats.has(k): var m: ShaderMaterial = (b if b else material()).duplicate(); m.shader = load("res://assets/environments/gelo/mundo_neve.gdshader"); m.next_pass = null if sem else m.next_pass; _mats[k] = m
	return _mats[k]

## `variante` escolhe entre as pinturas da peça (a mesma casa com outra cara).
static func peca(nome: String, variante := 0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = nome
	mi.mesh = malha(nome)
	var m := pintado(nome, variante) if nome != "pedra_tinta" else tinta_viva()
	if m: mi.set_surface_override_material(0, m)
	return mi

## O que o Sakray deixou pintado no ar (degraus, pedras do rio): a mesma tinta viva das armas.
static func tinta_viva() -> ShaderMaterial:
	if not _mats.has("viva"): var m := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.3, Color("3f86ff")); m.set_shader_parameter("energia", 1.5); m.set_shader_parameter("plano", Color("10207e")); _mats["viva"] = m
	return _mats["viva"]

## Material com a pintura projetada de data/pintura.json (feita por tools/arte/pincel.py).
static func pintado(nome: String, variante := 0) -> ShaderMaterial:
	if _pinturas.is_empty():
		_pinturas = JSON.parse_string(FileAccess.get_file_as_string("res://data/pintura.json")) if FileAccess.file_exists("res://data/pintura.json") else {"-": []}
	var l: Array = _pinturas.get(nome, [])
	if l.is_empty(): return null
	var p: Dictionary = l[variante % l.size()]
	if not p.has("mat"):
		var m: ShaderMaterial = material().duplicate()
		var v: Array = p.m; var aj := PackedVector3Array()
		for i in 24: aj.append(Vector3(p.aj[i * 3], p.aj[i * 3 + 1], p.aj[i * 3 + 2]) if i * 3 + 2 < p.aj.size() else Vector3.ONE)
		m.set_shader_parameter("tem_pintura", true)
		m.set_shader_parameter("pintura", load("res://assets/environments/pintados/%s.webp" % p.arq))
		m.set_shader_parameter("proj_u", Vector4(v[0], v[1], v[2], v[3]))
		m.set_shader_parameter("proj_v", Vector4(v[4], v[5], v[6], v[7]))
		m.set_shader_parameter("proj_z", Vector4(v[8], v[9], v[10], v[11]))
		m.set_shader_parameter("proj_d", Vector3(p.d[0], p.d[1], p.d[2]))
		m.set_shader_parameter("ajuste", aj)
		p.mat = m
	return p.mat
