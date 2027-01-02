extends StoryScene
## Alguém que só existe no espelho anda ao lado dele (capítulo 25). passo: {quem, liga: false para ir embora}
static var vivo: Villager
func _cena(p: Dictionary) -> void:
	var e := Mirror.daqui(); if is_instance_valid(vivo): e.larga(vivo); vivo.queue_free()
	vivo = null; if not p.get("liga", true): return
	var v := Villager.new(p.quem); vivo = v; Game.nivel.add_child(v); v.poe_estado(2); var x := j.global_position.x - 1.5; v.poe(Vector3(x, chao(x), -0.9), 1.0); e.reflete(v, "so_la"); v.segue(1.9)
