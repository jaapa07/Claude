class_name FestivalBody
extends Node3D
## O corpo de uma pessoa da festa: quimono em dois tons, pernas, mangas que caem e, se quiser, uma máscara que racha e se parte.
## Quem usa: o Imitador, a pessoa liberta e as sombras de gente. O corpo e os movimentos vêm de tools/arte/festeiros.py.

const PASTA := "res://assets/characters/festa/"
## [pano, estampa e faixa]
const ROUPAS := [["f1e6d4", "c81f2c"], ["2c4a86", "e8c65a"], ["efe2ee", "7a35a8"], ["1f6f6c", "f0dcb8"], ["b8322f", "f4ead8"], ["e9dcc0", "2f6a4a"], ["39304f", "e07a3a"], ["f0c9b4", "8a2350"]]
const PELES := ["efcdb2", "d9a67e", "b57b54", "f3d9c4"]
const MASCARAS := ["okame", "raposa", "oni", "risonha", "branca"]
const TAM_MASC := 0.80
const CICLOS := ["parado", "danca_a", "danca_b", "anda", "ajoelhada", "sentada", "dormindo", "fala_a", "fala_b", "ri", "palmas", "medo"]
const CALMOS := ["parado", "fala_a", "fala_b", "ri", "medo"]      # cada um no próprio tempo: dois vizinhos nunca respiram juntos
static var _malhas_masc := {}
var qual := "festeira"
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var mascara: MeshInstance3D
var mat_masc: ShaderMaterial
static var _cenas := {}                        # sem isto o arquivo era lido de novo a cada pessoa
var racha := 0.0                               # a que se vê; corre até `_racha`
var _racha := 0.0
var _voa := -1.0
var _livre := 0.0
var _tinta := 1.0
var _aviso := 0.0
var _aviso_q := 0.0
var _jeito := randf_range(0.88, 1.12)

## `sombra_`: em vez de roupa, a silhueta quebrada das sombras de gente. `masc`: 0 a 4 (MASCARAS), ou -1 sem máscara.
func _init(quem := "festeira", masc := -1, roupa := 0, pele := 0, sombra_ := false) -> void:
	if _cenas.get(quem) == null: _cenas[quem] = load(PASTA + quem + ".glb")
	qual = quem; modelo = (_cenas[quem] as PackedScene).instantiate(); add_child(modelo); var mapa: Texture2D = null if sombra_ else load(PASTA + quem + "_mapa.png")
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.5
		for s in m.mesh.get_surface_count():
			var mt: ShaderMaterial
			if sombra_: mt = InkMaterials.toon(null, 2.0)
			else:
				mt = ShaderMaterial.new(); mt.shader = load("res://assets/shaders/festeiro.gdshader"); mt.set_shader_parameter("tex", mapa); var r: Array = ROUPAS[roupa % ROUPAS.size()]; mt.set_shader_parameter("pano", Color(r[0])); mt.set_shader_parameter("estampa", Color(r[1])); mt.set_shader_parameter("pele", Color(PELES[pele % PELES.size()]))
				var o := ShaderMaterial.new(); o.shader = preload("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", 2.0); o.set_shader_parameter("cor", Color("120a26")); o.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = o
			m.set_surface_override_material(s, mt); mats.append(mt)
	ShadowKit.bicho(modelo, PASTA + quem, mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n: String in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in CICLOS else Animation.LOOP_NONE
	if masc >= 0: _poe_mascara(masc)
	ap.animation_finished.connect(func(n: StringName) -> void: if n in [&"susto", &"alivio"]: toca("parado", 0.4))
	toca("parado")

static func malha_da_mascara(k: int) -> ArrayMesh:
	if not _malhas_masc.has(k):
		var o := (load(PASTA + "mascaras.glb") as PackedScene).instantiate(); var m: Mesh = InkMaterials.malhas(o)[0].mesh; var a := ArrayMesh.new(); a.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, m.surface_get_arrays(k)); _malhas_masc[k] = a; o.free()
	return _malhas_masc[k]

static func material_da_mascara(k: int) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/mascara.gdshader"); m.set_shader_parameter("quadros_mascara", load("res://assets/environments/mascaras.webp")); m.set_shader_parameter("qual", float(k)); return m

## O osso `rosto` marca onde a máscara encosta e para onde ela olha.
func _poe_mascara(k: int) -> void:
	var p := BoneAttachment3D.new(); p.bone_name = "rosto"; skel.add_child(p); mascara = MeshInstance3D.new(); mascara.scale = Vector3.ONE * TAM_MASC; mascara.mesh = malha_da_mascara(k); mat_masc = material_da_mascara(k); mascara.material_override = mat_masc; mascara.extra_cull_margin = 3.0; mascara.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; p.add_child(mascara)

func toca(nome: String, mistura := 0.2, vel := 1.0) -> void:
	if ap.current_animation != nome: ap.play(nome, mistura); if nome == "parado": ap.seek(randf() * ap.current_animation_length)
	ap.speed_scale = vel * (_jeito if nome in CALMOS else 1.0)

## Conversa: a cada fala um gesto, e depois volta a esperar. Quem está dançando, de joelhos ou sentado fica como está.
func conversa(sim: bool) -> void:
	if sim and ap.current_animation in ["parado", "fala_a", "fala_b", "ri"]: _dito = not _dito; toca("fala_a" if _dito else "fala_b", 0.25)
	elif not sim and ap.current_animation in ["fala_a", "fala_b"]: toca("parado", 0.35)
var _dito := false

## Põe a dança no compasso: `f` vai de 0 a 1 em quatro batidas.
func na_batida(nome: String, f: float, mistura := 0.25) -> void:
	toca(nome, mistura, 0.0); var d := ap.get_animation(nome).length; ap.seek(fposmod(f, 1.0) * d, false)

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)
	if mat_masc and nome in [&"some", &"flash"]: mat_masc.set_shader_parameter(nome, v)

## 1 = tomado pela tinta, 0 = livre.
func tinta(v: float) -> void: _tinta = v; for m in mats: m.set_shader_parameter("tinta", v)
## A máscara acende: ele vai copiar.
func avisa(sim: bool) -> void: _aviso_q = 1.0 if sim else 0.0
## 1, 2 ou 3 rachaduras.
func quebra(n: int) -> void: _racha = float(n)
## A máscara se solta em cacos.
func parte() -> void: _voa = 0.0; _racha = 3.0; racha = 3.0
## Quem se livrou da máscara ganha o próprio rosto (capítulo 9): 0 pai, 1 mulher, 2 homem, 3 menina.
var _cara: MeshInstance3D
static var _mat_cara: StandardMaterial3D
func ganha_rosto(k: int) -> void:
	if _cara == null: var pr := BoneAttachment3D.new(); pr.bone_name = "rosto"; skel.add_child(pr); _cara = MeshInstance3D.new(); pr.add_child(_cara)
	if _mat_cara == null: _mat_cara = StandardMaterial3D.new(); _mat_cara.albedo_texture = load(PASTA + "rostos.webp"); _mat_cara.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _mat_cara.roughness = 1.0; _mat_cara.specular_mode = BaseMaterial3D.SPECULAR_DISABLED; _mat_cara.render_priority = 1
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var o := Vector2(k % 2, k / 2) * 0.5
	for i in 8: for n in 8: for q: Vector2 in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 0), Vector2(1, 1), Vector2(0, 1)]: var u := (Vector2(i, n) + q) / 8.0; st.set_uv(o + u * 0.5); st.set_normal(Vector3((u.x - 0.5) * 0.9, 0.1, 1).normalized()); st.add_vertex(Vector3((u.x - 0.5) * CARA.x, (0.5 - u.y) * CARA.y, FUNDO[(n + int(q.y)) * 9 + i + int(q.x)] * 0.001))
	if k == 0: for mt in mats: mt.set_shader_parameter("cabelo", Color("3d3230"))
	_cara.mesh = st.commit(); _cara.material_override = _mat_cara; _cara.position = Vector3(0.0, -0.004, 0.007); _cara.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _cara.extra_cull_margin = 1.0
const CARA := Vector2(0.25, 0.25)
## Quanto o rosto recua em cada ponto do decalque (9 x 9, em milímetros): a mesma casca de tools/arte/festeiros_novos.py.
const FUNDO := [-65, -65, -65, -43, -38, -43, -65, -65, -65, -54, -54, -38, -23, -19, -23, -38, -54, -54, -49, -49, -27, -13, -10, -13, -27, -49, -49, -47, -47, -24, -11, -7, -11, -24, -47, -47, -47, -47, -25, -10, -6, -10, -25, -47, -47, -46, -46, -30, -10, -6, -10, -30, -46, -46, -47, -47, -47, -14, -7, -14, -47, -47, -47, -53, -53, -53, -34, -17, -34, -53, -53, -53, -56, -56, -56, -48, -23, -48, -56, -56, -56]
func rosto() -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone("rosto")).origin
func mao(l := "R") -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone("hand_" + l)).origin

func _process(dt: float) -> void:
	if mat_masc == null: return
	racha = move_toward(racha, _racha, dt * 4.5); _aviso = move_toward(_aviso, _aviso_q, dt * 7.0); mat_masc.set_shader_parameter("racha", racha); mat_masc.set_shader_parameter("aviso", _aviso)
	if _voa >= 0.0:
		_voa += dt; mat_masc.set_shader_parameter("voa", _voa); if _voa > 1.1: mascara.visible = false
