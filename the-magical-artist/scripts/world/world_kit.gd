class_name WorldKit
## Peças do cenário: carrega cada GLB uma vez e devolve instâncias já com os materiais do mundo.

const PASTA := "res://assets/environments/pecas/"
static var _malhas := {}
static var _mats := {}
static var _luzes := {}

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
			me.surface_set_material(i, material(i == 1))
		_malhas[nome] = me
		n.free()
	return _malhas[nome]

static func existe(nome: String) -> bool:
	return ResourceLoader.exists(PASTA + nome + ".glb")

## Lanternas e janelas acesas da peça: [x, y, z, raio].
static func luzes(nome: String) -> Array:
	if _luzes.is_empty(): _luzes = JSON.parse_string(FileAccess.get_file_as_string("res://data/luzes.json"))
	return _luzes.get(nome, [])

static func peca(nome: String) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = nome
	mi.mesh = malha(nome)
	return mi
