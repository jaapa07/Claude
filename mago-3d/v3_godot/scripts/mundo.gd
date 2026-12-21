class_name Mundo
extends Node3D
## Carrega o mundo exportado da versão web (assets/mundo): cenário, vegetação instanciada (MultiMesh),
## chão com colisão (HeightMapShape3D) e obstáculos (cilindros). Também responde a altura do chão.

const BASE := "res://assets/mundo/"

var info: Dictionary = {}
var alturas := PackedFloat32Array()
var amostras := 561
var origem := Vector2(-280, -280)
var corpo: StaticBody3D


func carregar() -> void:
	info = JSON.parse_string(FileAccess.get_file_as_string(BASE + "mundo.json"))
	var h: Dictionary = info["alturas"]
	amostras = int(h["amostras"])
	origem = Vector2(h["origem"][0], h["origem"][1])
	# abre espaço para as regiões e trilhas do Cenario (só troncos e pedras: as casas ficam)
	info["colisores"] = (info["colisores"] as Array).filter(func(c): return float(c["r"]) > 2.5 or not Cenario.limpo(c["x"], c["z"], false))
	alturas = FileAccess.get_file_as_bytes(BASE + str(h["arquivo"])).to_float32_array()
	_aplainar(Cenario.SANTUARIO, Cenario.NIVEL_SANTUARIO, 10.0, 12.5)
	var cena: Node3D = (load(BASE + "mundo.glb") as PackedScene).instantiate()
	cena.name = "Cenario"
	add_child(cena)
	Materiais.converter(cena)
	_sombras(cena)
	_vegetacao()
	_colisao()


## Nivela o chão em volta de `c` (plataforma do Santuário).
func _aplainar(c: Vector2, nivel: float, r0: float, r1: float) -> void:
	for z in range(int(c.y - r1) - 1, int(c.y + r1) + 2):
		for x in range(int(c.x - r1) - 1, int(c.x + r1) + 2):
			var k := (z - int(origem.y)) * amostras + x - int(origem.x)
			alturas[k] = lerpf(nivel, alturas[k], smoothstep(r0, r1, Vector2(x, z).distance_to(c)))


## Altura do chão caminhável (interpolação bilinear da grade de 1 m).
func altura(x: float, z: float) -> float:
	var gx := clampf(x - origem.x, 0.0, amostras - 1.001)
	var gz := clampf(z - origem.y, 0.0, amostras - 1.001)
	var i := int(gx)
	var j := int(gz)
	var fx := gx - i
	var fz := gz - j
	var a := alturas[j * amostras + i]
	var b := alturas[j * amostras + i + 1]
	var c := alturas[(j + 1) * amostras + i]
	var d := alturas[(j + 1) * amostras + i + 1]
	return lerpf(lerpf(a, b, fx), lerpf(c, d, fx), fz)


func _sombras(raiz: Node) -> void:
	# chão, montanhas e água só recebem sombra (economiza o mapa de sombra)
	for no in raiz.find_children("*", "MeshInstance3D", true, false):
		var mi := no as MeshInstance3D
		var n := String(mi.name).to_lower()
		if n.begins_with("terreno") or n.begins_with("montanhas") or n.begins_with("lago"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func _vegetacao() -> void:
	var tipos: Array = info["vegetacao"]["tipos"]
	for t in tipos:
		var nome := str(t["nome"])
		var cena: Node = (load(BASE + "vegetacao/%s.glb" % nome) as PackedScene).instantiate()
		var mi := cena.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D
		var dados := FileAccess.get_file_as_bytes(BASE + "vegetacao/%s.inst" % nome).to_float32_array()
		var n := dados.size() / 19
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.mesh = mi.mesh
		mm.instance_count = n
		var baixa := nome in ["grama", "flores"]
		for k in n:
			var o := k * 19
			if Cenario.limpo(dados[o + 12], dados[o + 14], baixa):
				mm.set_instance_transform(k, Transform3D(Basis.from_scale(Vector3.ONE * 0.0001), Vector3(dados[o + 12], -50, dados[o + 14])))
				continue
			var base := Basis(Vector3(dados[o], dados[o + 1], dados[o + 2]), Vector3(dados[o + 4], dados[o + 5], dados[o + 6]), Vector3(dados[o + 8], dados[o + 9], dados[o + 10]))
			mm.set_instance_transform(k, Transform3D(base, Vector3(dados[o + 12], dados[o + 13], dados[o + 14])))
			mm.set_instance_color(k, Color(dados[o + 16], dados[o + 17], dados[o + 18]))
		var mmi := MultiMeshInstance3D.new()
		mmi.name = "Veg_" + nome
		mmi.multimesh = mm
		var mat := mi.get_active_material(0) as BaseMaterial3D
		if mat:
			var tm := Materiais.toon_de(mat, false, true)
			tm.set_shader_parameter("vento", {"grama": 0.16, "flores": 0.1, "arvore_copa": 0.012, "pinheiro_copa": 0.01, "arbusto": 0.03}.get(nome, 0.0))
			mmi.material_override = tm
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if t["sombra"] else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if nome in ["grama", "flores"]:
			mmi.visibility_range_end = 70.0  # grama e flores somem ao longe (desempenho)
			mmi.visibility_range_end_margin = 10.0
			mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		add_child(mmi)
		cena.free()


func _colisao() -> void:
	corpo = StaticBody3D.new()
	corpo.name = "Colisao"
	add_child(corpo)
	var hm := HeightMapShape3D.new()
	hm.map_width = amostras
	hm.map_depth = amostras
	hm.map_data = alturas
	var cs := CollisionShape3D.new()
	cs.shape = hm
	# a grade vai de origem a origem+(amostras-1); o shape é centrado no nó
	cs.position = Vector3(origem.x + (amostras - 1) * 0.5, 0, origem.y + (amostras - 1) * 0.5)
	corpo.add_child(cs)
	for c in info["colisores"]:
		_cilindro(c["x"], c["z"], float(c["r"]))


## Obstáculo novo (peças do Cenario): segura o mago, as criaturas e as magias.
func adicionar_colisor(x: float, z: float, r: float) -> void:
	info["colisores"].append({"x": x, "z": z, "r": r})
	_cilindro(x, z, r)


func _cilindro(x: float, z: float, r: float) -> void:
	var cil := CylinderShape3D.new()
	cil.radius = r
	cil.height = 30.0
	var s := CollisionShape3D.new()
	s.shape = cil
	s.position = Vector3(x, altura(x, z), z)
	corpo.add_child(s)
