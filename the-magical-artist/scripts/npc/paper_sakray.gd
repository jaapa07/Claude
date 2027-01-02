class_name PaperSakray
extends Node3D
## O Sakray de papel: o mesmo corpo, recortado em folha, sem cor e com o traço torto. Aparece de longe no 11, de perto no 12. A pilha do 18 são folhas recortadas dele (scripts/story/true_shadow.gd).
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []

## `leve`: a folha das lutas, com 5 mil triângulos (tools/arte/papel_leve.gd). De perto, nas cenas, vale a inteira.
func _init(leve := false) -> void:
	var o: Node3D = (load("res://assets/characters/sakray/sakray.glb") as PackedScene).instantiate(); add_child(o); ap = o.find_children("*", "AnimationPlayer", true, false)[0]; skel = o.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.18
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "andar", "correr", "nadar", "boiar"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(o):
		if leve: m.mesh = load("res://assets/characters/sakray/papel_leve.res")
		m.extra_cull_margin = 2.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF                       # papel não faz sombra: é por aí que se conhece
		var mt := ShaderMaterial.new(); mt.shader = load("res://assets/shaders/papel_vivo.gdshader"); var c := ShaderMaterial.new(); c.shader = load("res://assets/shaders/ink_outline.gdshader"); c.set_shader_parameter("largura", 2.4); c.set_shader_parameter("cor", Color("241a4a")); c.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = c
		for s in m.mesh.get_surface_count():
			var nome := m.mesh.surface_get_material(s).resource_name; var t: ShaderMaterial = mt.duplicate(); t.next_pass = c; t.set_shader_parameter("tex", load("res://assets/characters/sakray/sakray_cor.png" if nome == "corpo" else "res://assets/characters/sakray/sakray_rosto.png")); m.set_surface_override_material(s, t); mats.append(t)
func param(n: StringName, v: Variant) -> void: for m in mats: m.set_shader_parameter(n, v)
func toca(n: String, fade := 0.18, vel := 1.0) -> void: if ap.has_animation(n): ap.play(n, fade); ap.seek(0.0, false); ap.speed_scale = vel
func anda(sim: bool) -> void: toca("andar" if sim else "parado")
