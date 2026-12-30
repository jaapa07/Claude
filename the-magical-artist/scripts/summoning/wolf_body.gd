class_name WolfBody
extends Node3D
## O corpo do Lobo de Tinta, o mesmo para o lobo da mata funda e para a página Lobo Ilustrado.
## A pata direita da frente nasce como rascunho: `perna(k)` vai de 0 (só linhas soltas) a 1 (tinta inteira).

const ARQ := "res://assets/creatures/lobo.glb"
const CICLOS := ["parado", "anda", "corre", "fareja", "rosna", "deitado", "treme", "caido", "parado_manco", "anda_manco", "corre_manco", "sentado"]
## Enquanto o corpo definitivo não chega, a Onça empresta o dela.
const EMPRESTA := {"parado": "parada", "anda": "corre", "corre": "corre", "salto": "salto", "bote": "golpe", "fareja": "parada", "rosna": "ruge", "uiva": "ruge", "deita": "senta", "deitado": "senta", "levanta": "parada", "sentado": "senta", "treme": "senta", "pata": "golpe", "cai": "senta", "caido": "senta", "carinho": "afago"}
const NEUTRO := {"cor": Color("22408f"), "borda": Color("3a66d8"), "veio": Color("9fc4e6"), "plano": Color("10184f"), "fundo": Color("050716")}
const AMIGO := {"cor": Color("2a6cff"), "borda": Color("2154ff"), "veio": Color("6be1ff"), "plano": Color("0d166b"), "fundo": Color("05071d")}

var ap: AnimationPlayer
var skel: Skeleton3D
var modelo: Node3D
var mats: Array[ShaderMaterial] = []
var clipe := ""
var inteira := 1.0                             # quanto da pata já é tinta
var _lobo := false

func _init(escala := 1.0) -> void:
	_lobo = ResourceLoader.exists(ARQ); var arq := ARQ if _lobo else "res://assets/creatures/onca.glb"; modelo = (load(arq) as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala * (1.0 if _lobo else 1.55)
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in CICLOS or n in ["parada", "senta"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load(arq.replace(".glb", "_cor.png")), 2.4); mt.set_shader_parameter("solto", 0.06); m.set_surface_override_material(s, mt); mats.append(mt)

## Toca um movimento. Com a pata em rascunho, parado, andar e correr viram a versão manca.
func toca(nome: String, fade := 0.2, vel := 1.0, de_novo := false) -> void:
	clipe = nome; var n := nome
	if inteira < 0.5 and ap.has_animation(n + "_manco"): n += "_manco"
	if not ap.has_animation(n): n = EMPRESTA.get(n, "parada")
	if ap.current_animation == n and not de_novo: ap.speed_scale = vel; return
	if de_novo: ap.stop(true)
	ap.play(n, fade); ap.speed_scale = vel

func dura(nome: String) -> float: var n: String = nome if ap.has_animation(nome) else EMPRESTA.get(nome, "parada"); return ap.get_animation(n).length

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func cores(c: Dictionary) -> void:
	for k: String in c: param(k, c[k])

## 0 = a pata é só rascunho, 1 = inteira.
func perna(k: float) -> void: inteira = clampf(k, 0.0, 1.0); param("perna", inteira)

func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin
