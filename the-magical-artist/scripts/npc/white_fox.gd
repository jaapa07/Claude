class_name WhiteFox
extends Node3D
## A raposa branca: a forma de quem roubou o laranja. Usa o esqueleto do Lobo de Tinta, pequeno e leve, com pelo branco pintado (tools/arte/raposa_branca.py), orelhas maiores, focinho fino e cauda gorda.

const PELO := "res://assets/creatures/raposa_cor.webp"
## Osso -> tamanho: é o que faz o lobo virar raposa.
const JEITO := {"ear_R": Vector3(1.30, 1.55, 1.2), "ear_L": Vector3(1.30, 1.55, 1.2), "jaw": Vector3(0.72, 0.95, 0.8), "neck": Vector3(0.84, 1.0, 0.84), "tail_1": Vector3(1.45, 1.06, 1.45), "tail_2": Vector3(1.35, 1.06, 1.35)}
var corpo: WolfBody

func _init(tam := 0.46) -> void:
	corpo = WolfBody.new(tam); add_child(corpo); corpo.une(); var mt := InkMaterials.toon(load(PELO), 1.8); mt.set_shader_parameter("recorte", 0.30); var m := InkMaterials.malhas(corpo.modelo)[0]
	for s in m.mesh.get_surface_count(): if m.get_surface_override_material(s) != corpo.mats[1]: m.set_surface_override_material(s, mt)
	for v in corpo.mats: if v.has_meta(&"sombra"): mt.set_meta(&"sombra", v.get_meta(&"sombra"))
	corpo.mats.assign([mt, corpo.mats[1]]); for n: String in JEITO: var o := corpo.skel.find_bone(n); if o >= 0: corpo.skel.set_bone_pose_scale(o, JEITO[n])
	corpo.toca("sentado", 0.0)

func olha_para(p: Vector3) -> void: var d := p - global_position; rotation.y = atan2(d.x, d.z)

## Corre e some por cima de um telhado: uma arrancada e um salto comprido.
func foge(ate: Vector3, seg := 1.5) -> void:
	var de := global_position; olha_para(Vector3(ate.x, de.y, ate.z)); corpo.toca("corre", 0.05, 1.3); var fx := Game.combate.fx
	var tw := create_tween(); tw.tween_method(func(u: float) -> void:
		var p := de.lerp(ate, u); var s := smoothstep(0.42, 1.0, u); p.y = lerpf(de.y, ate.y, s) + 1.1 * sin(PI * s); global_position = p
		if u > 0.42 and corpo.clipe != "salto": corpo.toca("salto", 0.08); fx.respingo(p, Vector3.UP, 2.4, 10, [Color("ffffff"), Color("cfe0f4")], 0.10, 0.8)
		, 0.0, 1.0, seg)
