class_name DrawnFriend
extends Villager
## Um amigo desenhado (capítulo 24): o corpo é o mesmo, mas é papel e traço azul. Anda, segura, bate. Não fala. E não fica.
var folha: Array[ShaderMaterial] = []
var some_ := 1.0
var _quer := 0.0
var _rap := 1.6

func _init(quem: String) -> void:
	super(quem); estado = 2; mats.clear(); if corpo_sombra: corpo_sombra.visible = false; corpo_sombra = null
	for mi: MeshInstance3D in InkMaterials.malhas(modelo):
		if mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY: mi.visible = false; continue
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for s in mi.mesh.get_surface_count():
			var v := mi.get_surface_override_material(s) as ShaderMaterial; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/gelo/amigo.gdshader"); mt.set_shader_parameter("tex", v.get_shader_parameter("tex") if v else null)
			var c := ShaderMaterial.new(); c.shader = load("res://assets/shaders/ink_outline.gdshader"); c.set_shader_parameter("largura", 2.2); c.set_shader_parameter("cor", Color("2a5cf0")); c.set_shader_parameter("cor_da_peca", 0.0); mt.next_pass = c; mi.set_surface_override_material(s, mt); folha.append(mt)
	_param("some", 1.0)

func _ready() -> void: toca("parado", 0.0)
func _param(n: StringName, v: Variant) -> void: for f in folha: InkMaterials.ajusta(f, n, v)
## Enquanto é desenhado, de 0 a 1.
func traca(u: float) -> void: _quer = 1.0 - u; some_ = _quer; _param("some", some_)
func surge(rap := 2.4) -> void: _rap = rap; _quer = 0.0
## Desfaz-se em pingos. Não volta.
func desfaz(seg := 0.9) -> void:
	_rap = 1.0 / seg; _quer = 1.0; Sound.toca("desfaz", -6.0, 1.1)
	for k in 7: if is_inside_tree(): Game.combate.fx.respingo(global_position + Vector3(0, 0.25 * k + 0.1, 0.2), Vector3(0.3, 1, 0), 1.6, 5, [Color("dff1ff"), Color("3f8cff")], 0.08, 1.1, 0.5); await get_tree().create_timer(seg / 8.0, false).timeout
	await get_tree().create_timer(0.3, false).timeout; queue_free()
func _process(dt: float) -> void:
	super(dt); if some_ != _quer: some_ = move_toward(some_, _quer, dt * _rap); _param("some", some_); visible = some_ < 0.999
