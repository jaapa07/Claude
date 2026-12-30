class_name StainMark
extends Node3D
## As manchas de um monstro: gotas de tinta que se juntam em arco por cima dele. Sem sujar de novo, secam.

var n := 0
var quando := {}                               # golpe -> instante da última mancha
var _e: InkEnemy
var _dura := 7.0
var _resta := 0.0
var _t := 0.0
var _g: Array[Sprite3D] = []
var _estourou := false

func _init(e: InkEnemy, dura: float) -> void: _e = e; _dura = dura; top_level = true

func _lugar(i: int, total: int) -> Vector3: var a := deg_to_rad(90.0 - (i - (total - 1) / 2.0) * 24.0); var r := 0.62 + _e.raio * 0.30; return Vector3(cos(a) * r, sin(a) * r - r * 0.35, 0.0)

func soma(k: int, total: int) -> void:
	_resta = _dura; var antes := n; n = mini(n + k, total)
	for i in range(antes, n):
		var s := Sprite3D.new(); s.texture = UiKit.icone("gota"); s.billboard = BaseMaterial3D.BILLBOARD_ENABLED; s.no_depth_test = true; s.shaded = false; s.pixel_size = 0.0030; s.render_priority = 6; s.modulate = Color("2f7bff"); add_child(s); _g.append(s)
		var b := Sprite3D.new(); b.texture = s.texture; b.billboard = s.billboard; b.no_depth_test = true; b.shaded = false; b.pixel_size = 0.0041; b.render_priority = 5; b.modulate = Color("eef8ff"); s.add_child(b); b.position = Vector3(0, 0.006, -0.01)
		s.position = _lugar(i, total); s.scale = Vector3.ONE * 0.01; create_tween().tween_property(s, "scale", Vector3.ONE, 0.22).set_delay(0.05 * (i - antes)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if n >= total - 1: for s in _g: s.modulate = Color("8fe0ff")                               # falta pouco: elas se acendem

func estoura() -> void:
	_estourou = true
	for s in _g: var w := create_tween().set_parallel(); w.tween_property(s, "position", s.position * 0.1, 0.10); w.tween_property(s, "scale", Vector3.ONE * 1.6, 0.10)
	get_tree().create_timer(0.12, false).timeout.connect(queue_free)

func _process(dt: float) -> void:
	_t += dt; if _estourou: return
	if not is_instance_valid(_e) or not _e.vivo(): queue_free(); return
	global_position = _e.global_position + Vector3(0, _e.alto + 0.10, 0.25); _resta -= dt
	if _resta < 1.4: for s in _g: s.modulate.a = 0.35 + 0.5 * absf(sin(_t * 9.0))
	if _resta <= 0.0: queue_free()
