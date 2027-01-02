class_name InkLady
extends Node3D
## A raposa de nove caudas em tinta, para o super especial: o mesmo modelo e a mesma folha dela, com o sombreador de tinta por cima. Não carrega textura nova.
## nasce(u): 0 = só o traço no chão, 1 = inteira, com as caudas abertas. Ainda não entra em nenhum capítulo: espera o autor aprovar.

const ARQ := "res://assets/characters/moradores/freya"
const CAUDAS := "abcdefghi"
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var _nasceu := 1.0
var _volta: InkTrail                            # a volta riscada no chão, de onde ela sobe
var _abre := 1.18                              # quanto as caudas crescem em relação à pessoa

func _init() -> void:
	modelo = (load(ARQ + ".glb") as PackedScene).instantiate(); add_child(modelo); ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 2.0; var mt := ShaderMaterial.new(); mt.shader = preload("res://assets/shaders/tinta_gente.gdshader"); mt.set_shader_parameter("tex", load(ARQ + "_cor.png")); mt.set_shader_parameter("alto", 2.0)
		var o := ShaderMaterial.new(); o.shader = preload("res://assets/shaders/ink_outline.gdshader"); o.set_shader_parameter("largura", 2.6); o.set_shader_parameter("cor", Color("2f74ff")); o.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = o; m.material_override = mt; mats.append(mt)
	_volta = InkTrail.new().estilo("tinta"); _volta.vida = 0.0; _volta.max_pontos = 80; add_child(_volta); ShadowKit.corpo(modelo, ARQ); for c in ["r_pisca", "r_ri", "r_fala_a", "r_fala_b", "r_triste"]: var i := skel.find_bone(c); if i >= 0: skel.set_bone_pose_scale(i, Vector3.ONE * 0.001)
	nasce(1.0)

func param(nome: StringName, v: Variant) -> void: for m in mats: InkMaterials.ajusta(m, nome, v)

## As caudas saem por último, uma depois da outra.
func nasce(u: float) -> void:
	_nasceu = clampf(u, 0.0, 1.0); param(&"nasce", _nasceu); for m in mats: (m.next_pass as ShaderMaterial).set_shader_parameter("some", 1.0 - smoothstep(0.75, 1.0, _nasceu))
	for i in CAUDAS.length(): var b := skel.find_bone("cauda_" + CAUDAS[i]); skel.set_bone_pose_scale(b, Vector3.ONE * maxf(_abre * smoothstep(0.35 + 0.05 * i, 0.60 + 0.05 * i, _nasceu), 0.02))

## A volta no chão, riscada com o pincel: u de 0 a 1 fecha o círculo. Ela nasce do meio dele.
func risca(u: float, raio := 1.05) -> void:
	_volta.limpa(); if u <= 0.02: return
	var n := int(64 * minf(u, 1.0)) + 2
	for i in n: var a := -PI * 0.5 + TAU * 1.06 * i / 64.0; var d := Vector3(cos(a), 0, sin(a)); _volta.ponto(global_position + d * (raio + 0.05 * sin(a * 3.0)) + Vector3(0, 0.05, 0), 0.20 + 0.07 * sin(a * 2.0 + 0.6), 1.0, d)
