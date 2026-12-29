class_name SkipButton
extends Control
## "Pular", no canto das cenas. O que falta da cena acontece depressa, atrás de uma cortina de tinta.

signal pediu
var margem := Vector4(20, 14, 20, 14)
var _no: Label
var _ic: TextureRect

func _init() -> void: UiKit.cheio(self); visible = false; _no = UiKit.rotulo("Pular", 28, UiKit.PAPEL, "titulo", 8); add_child(_no); _ic = UiKit.figura(UiKit.icone("avanca"), Rect2(0, 0, 30, 30), UiKit.PAPEL); add_child(_ic)

func mostra(v: bool) -> void:
	if v == visible: return
	visible = v
	if v: modulate.a = 0.0; create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS).tween_property(self, "modulate:a", 0.85, 0.5)

func _process(_dt: float) -> void: if visible: _no.position = Vector2(size.x - margem.z - 126, margem.y - 2); _ic.position = _no.position + Vector2(84, 7)

func _input(e: InputEvent) -> void:
	if not visible or get_tree().paused: return
	var toca: bool = (e is InputEventScreenTouch and e.pressed) or (e is InputEventMouseButton and e.pressed and e.device != InputEvent.DEVICE_ID_EMULATION)
	if (toca and Rect2(_no.position, Vector2(126, 44)).grow(26).has_point(e.position)) or e.is_action_pressed("livro"): get_viewport().set_input_as_handled(); Sound.toca("vira", -6.0); pediu.emit()
