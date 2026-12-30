class_name InkMaterials
## Materiais do jogo, criados por código para que toda peça use o mesmo traço.

static func toon(tex: Texture2D, contorno := 2.4) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = preload("res://assets/shaders/ink_toon.gdshader")
	if tex: m.set_shader_parameter("tex", tex)
	if contorno > 0.0:
		var o := ShaderMaterial.new(); o.shader = preload("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", contorno)
		if tex: o.set_shader_parameter("tex", tex)
		m.next_pass = o
	return m

static func malhas(n: Node) -> Array[MeshInstance3D]:
	var l: Array[MeshInstance3D] = []
	if n is MeshInstance3D: l.append(n)
	for c in n.find_children("*", "MeshInstance3D", true, false): l.append(c)
	return l

## Ajusta um parâmetro no material e no contorno dele.
static func ajusta(m: Material, nome: StringName, v: Variant) -> void:
	if nome == &"some" and m and m.has_meta(&"sombra"): var s: Variant = m.get_meta(&"sombra"); if is_instance_valid(s): s.visible = float(v) < 0.5      # ShadowKit.bicho
	while m is ShaderMaterial: m.set_shader_parameter(nome, v); m = m.next_pass

## Tinta viva (armas, invocações e monstros): corpo quase preto, borda elétrica e veios acesos.
static func vivo(tex: Texture2D, contorno := 2.0, traco := Color("2a6cff")) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = preload("res://assets/shaders/ink_vivo.gdshader"); m.set_shader_parameter("tex", tex)
	if contorno > 0.0:
		var o := ShaderMaterial.new(); o.shader = preload("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", contorno); o.set_shader_parameter("cor", traco); o.set_shader_parameter("cor_da_peca", 0.0); m.next_pass = o
	return m
