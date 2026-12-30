class_name StarLight
extends Node3D
## Uma estrela que o menino contou cai e clareia um pedaço do chão por alguns segundos.

var _t := 0.0
var _raio := 1.9
var _dura := 5.0

func _init(p: Vector3, onde: Node3D) -> void:
	onde.add_child(self); global_position = p; var fx := Game.combate.fx; fx.flui(p + Vector3(randf_range(-3, 3), 7.0, -2.0), func() -> Vector3: return p, 6, 0.55, "luz", 0.10, 0.4); fx.clarao(p + Vector3(0, 0.5, 0.4), 2.8, 0.5, 1.1, 1.3); Sound.toca("nota_alta", -4.0, 1.5)

func _process(dt: float) -> void:
	_t += dt; NightLight.poe(self, global_position + Vector3(0, 0.6, 0), _raio * smoothstep(0.35, 0.7, _t) * (1.0 - smoothstep(_dura - 0.8, _dura, _t)))
	if _t >= _dura: NightLight.tira(self); queue_free()

func _exit_tree() -> void: NightLight.tira(self)
