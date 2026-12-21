class_name NumerosDano
extends Node3D
## Números de dano flutuando (Label3D sempre de frente, por cima de tudo).

var fonte: Font


func _ready() -> void:
	fonte = load("res://assets/fontes/Cinzel.ttf")


func mostrar(pos: Vector3, texto: String, cor: Color, grande := false) -> void:
	var l := Label3D.new()
	l.text = texto
	l.font = fonte
	l.font_size = 96 if grande else 72
	l.outline_size = 18
	l.outline_modulate = Color(0, 0, 0, 0.6)
	l.modulate = cor.lightened(0.45)
	l.pixel_size = 0.005
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.no_depth_test = true
	l.fixed_size = false
	l.render_priority = 10
	l.outline_render_priority = 9
	add_child(l)
	l.global_position = pos + Vector3(randf_range(-0.3, 0.3), 0, randf_range(-0.3, 0.3))
	var tw := create_tween().set_parallel(true)
	tw.tween_property(l, "global_position:y", l.global_position.y + 1.3, 1.1).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	tw.tween_property(l, "scale", Vector3.ONE, 0.25).from(Vector3.ONE * 1.4)
	tw.tween_property(l, "modulate:a", 0.0, 0.4).set_delay(0.7)
	tw.chain().tween_callback(l.queue_free)
