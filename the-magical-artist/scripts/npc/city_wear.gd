class_name CityWear
## O que a gente da cidade dos momentos veste por cima do corpo da festa, para bater com o retrato das falas: gorro e avental do padeiro, faixa do tocador, touca da menina da bola.
## As peças vêm de tools/arte/roupa_cidade.py. `id` é o do momento ("padeiro", "padeiro27"...); quem não está na lista fica como estava.

const PASTA := "res://assets/characters/festa/"
## [[pano, estampa, pele, cabelo], {peça: osso}]
const QUEM := {"padeiro": [["f1f3f8", "3a5796", "f0cdb0", "2c2a33"], {"padeiro_gorro": "head", "padeiro_peito": "chest", "padeiro_saia": "hips"}], "tocador": [["5f93c4", "e6eef6", "f3cfae", "7a4426"], {"tocador_faixa": "head"}], "menina": [["c8303a", "2f6fb0", "f6d6bf", "1c1a2a"], {"menina_touca": "head"}], "avo": [["d4e6e0", "5fb0cc", "f0d2ba", "ece9f2"], {}]}
static var _malhas := {}

static func veste(p: FrozenPerson, id: String) -> void:
	for k: String in QUEM:
		if not id.begins_with(k): continue
		for i in 4: p._cores[i] = Color(QUEM[k][0][i])
		for peca: String in QUEM[k][1]:
			var malha := _malha(peca); if malha == null: continue
			var at := BoneAttachment3D.new(); at.bone_name = QUEM[k][1][peca]; p.corpo.skel.add_child(at); var m := MeshInstance3D.new(); m.mesh = malha; var mt := InkMaterials.toon(load(PASTA + "adornos_cor.png"), 2.0); m.material_override = mt; m.extra_cull_margin = 1.0; at.add_child(m); p.adornos.append(mt)
		p.geada(p._geada); return

static func _malha(n: String) -> Mesh:
	if _malhas.is_empty() and ResourceLoader.exists(PASTA + "adornos.glb"):
		var o := (load(PASTA + "adornos.glb") as PackedScene).instantiate()
		for m in InkMaterials.malhas(o): _malhas[String(m.name)] = m.mesh
		o.free()
	return _malhas.get(n)
