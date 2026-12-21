class_name Materiais
## Converte os materiais importados do glTF para o visual do jogo:
## toon (4 faixas + rim) na maioria, shader de água para água/lago, cascata rolando,
## e mantém transparentes/emissivos (vidros, cristais, janelas) como estão.

const TOON := preload("res://shaders/toon.gdshader")
const TOON_DUPLO := preload("res://shaders/toon_duplo.gdshader")
const CONTORNO := preload("res://shaders/contorno.gdshader")
const AGUA := preload("res://shaders/agua.gdshader")
const CASCATA := preload("res://shaders/cascata.gdshader")

static var _cache: Dictionary = {}


## Percorre todas as malhas sob `raiz`. `contorno`: adiciona contorno escuro (personagens e bonecos).
## `unicos`: cria cópias exclusivas (para poder piscar/realçar só aquele objeto).
static func converter(raiz: Node, contorno := false, unicos := false, cor_vertice := false) -> Array[ShaderMaterial]:
	var criados: Array[ShaderMaterial] = []
	for no in raiz.find_children("*", "MeshInstance3D", true, false):
		var mi := no as MeshInstance3D
		if mi.mesh == null:
			continue
		for i in mi.mesh.get_surface_count():
			var original := mi.get_active_material(i)
			var novo := _converter_um(original, contorno, unicos, cor_vertice)
			if novo:
				mi.set_surface_override_material(i, novo)
				if novo is ShaderMaterial and novo.shader in [TOON, TOON_DUPLO]:
					criados.append(novo)
	return criados


static func _converter_um(m: Material, contorno: bool, unicos: bool, cor_vertice: bool) -> Material:
	if m == null or not (m is BaseMaterial3D):
		return null
	var chave := "%d_%s_%s_%s" % [m.get_instance_id(), contorno, unicos, cor_vertice]
	if not unicos and _cache.has(chave):
		return _cache[chave]
	var b := m as BaseMaterial3D
	var nome := b.resource_name
	var novo: Material = null
	if nome in ["water", "lake"]:
		novo = _agua(nome == "lake")
	elif nome == "stream":
		var s := ShaderMaterial.new()
		s.shader = CASCATA
		s.set_shader_parameter("textura", load("res://assets/texturas/stream.png"))
		novo = s
	elif b.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED or b.emission_enabled or nome in ["glass", "darkGlass", "gold", "iron", "mago_orb", "mago_gem", "mago_magic"]:
		# vidro, cristais, janelas acesas, metais: PBR original, com brilho reforçado nos emissivos
		if b.emission_enabled:
			var d := b.duplicate() as BaseMaterial3D
			d.emission_energy_multiplier = max(d.emission_energy_multiplier, 1.6)
			novo = d
		else:
			return null
	else:
		novo = toon_de(b, contorno, cor_vertice)
	if not unicos:
		_cache[chave] = novo
	return novo


## Material toon com a mesma cor, textura, mapa normal e transformação de UV do original.
static func toon_de(b: BaseMaterial3D, contorno := false, cor_vertice := false) -> ShaderMaterial:
	var t := ShaderMaterial.new()
	t.shader = TOON_DUPLO if b.cull_mode == BaseMaterial3D.CULL_DISABLED else TOON
	t.set_shader_parameter("cor", b.albedo_color)
	if b.albedo_texture:
		t.set_shader_parameter("textura", b.albedo_texture)
		t.set_shader_parameter("usar_textura", true)
	if b.normal_enabled and b.normal_texture:
		t.set_shader_parameter("mapa_normal", b.normal_texture)
		t.set_shader_parameter("usar_normal", true)
		t.set_shader_parameter("forca_normal", b.normal_scale)
	t.set_shader_parameter("usar_cor_vertice", cor_vertice or b.vertex_color_use_as_albedo)
	t.set_shader_parameter("uv_escala", b.uv1_scale)
	t.set_shader_parameter("uv_desloc", b.uv1_offset)
	if b.emission_enabled:
		t.set_shader_parameter("emissao", b.emission * b.emission_energy_multiplier)
	if contorno:
		var c := ShaderMaterial.new()
		c.shader = CONTORNO
		t.next_pass = c
	return t


static func _agua(lago: bool) -> ShaderMaterial:
	var s := ShaderMaterial.new()
	s.shader = AGUA
	s.set_shader_parameter("ondas", load("res://assets/texturas/waterN.png"))
	if lago:
		s.set_shader_parameter("cor_rasa", Color(0.3, 0.72, 0.92))
		s.set_shader_parameter("cor_funda", Color(0.08, 0.36, 0.62))
		s.set_shader_parameter("brilho", Color(0.02, 0.12, 0.25))
		s.set_shader_parameter("escala", 0.08)
	return s
