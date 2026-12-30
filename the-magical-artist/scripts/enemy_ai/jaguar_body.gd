class_name JaguarBody
extends Node3D
## Corpo da Onça de Tinta: o mesmo para a chefe da floresta e para a amiga que sai do livro.

var ap: AnimationPlayer
var mats: Array[ShaderMaterial] = []
var modelo: Node3D
var skel: Skeleton3D

func _init(escala := 1.0) -> void:
	modelo = (load("res://assets/creatures/onca.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parada", "corre", "senta", "galope", "passo"] else Animation.LOOP_NONE
	ap.playback_default_blend_time = 0.14
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load("res://assets/creatures/onca_cor.png"), 2.2); mt.set_shader_parameter("solto", 0.05); m.set_surface_override_material(s, mt); mats.append(mt)
	ShadowKit.bicho(modelo, "res://assets/creatures/onca", mats[-1])

func toca(nome: String, fade := 0.14, vel := 1.0, de_novo := false) -> void:
	if ap.current_animation == nome and not de_novo: ap.speed_scale = vel; return
	if de_novo: ap.stop(true)
	ap.play(nome, fade); ap.speed_scale = vel

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func cores(c: Dictionary) -> void:
	for k: String in c: param(k, c[k])

func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin
