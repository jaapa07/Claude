class_name PortSteps
## Os três passos da dança do porto, no corpo do Sakray e no de quem dança com ele: puxa a rede, joga a rede, pula a onda.
const NOMES := {"puxa": "Puxa!", "joga": "Joga!", "pula": "Pula!"}
const SEG := 0.42

static func heroi(q: String) -> void:
	var j := Game.jogador; var c := j.corpo; var o := j.global_position; var tw := j.create_tween(); tw.set_trans(Tween.TRANS_QUAD)
	match q:
		"puxa": c.base("pegar", 0.06); tw.tween_property(c, "rotation:z", 0.24, 0.16); tw.tween_property(c, "rotation:z", 0.0, 0.24)
		"joga": c.base("comandar", 0.06); tw.tween_property(c, "rotation:z", -0.24, 0.16); tw.tween_property(c, "rotation:z", 0.0, 0.24)
		"pula": c.base("pular", 0.04); tw.tween_property(j, "global_position:y", o.y + 0.75, 0.17).set_ease(Tween.EASE_OUT); tw.tween_property(j, "global_position:y", o.y, 0.17).set_ease(Tween.EASE_IN)
	_solta(o + Vector3(0, 0.1, 0.3), q)

static func amigo(v: Villager, q: String) -> void:
	if not is_instance_valid(v) or not v.visible or v._passo > 0.0: return
	var y := Game.nivel.altura(v.global_position.x); var tw := v.create_tween(); tw.set_trans(Tween.TRANS_QUAD); v.gesto({"puxa": "aponta", "joga": "comemora", "pula": "comemora"}[q], 0.6, 0.08)
	match q:
		"puxa": tw.tween_property(v, "rotation:z", 0.22, 0.16); tw.tween_property(v, "rotation:z", 0.0, 0.24)
		"joga": tw.tween_property(v, "rotation:z", -0.22, 0.16); tw.tween_property(v, "rotation:z", 0.0, 0.24)
		"pula": tw.tween_property(v, "global_position:y", y + 0.6, 0.17).set_ease(Tween.EASE_OUT); tw.tween_property(v, "global_position:y", y, 0.17).set_ease(Tween.EASE_IN)
	_solta(v.global_position + Vector3(0, 0.1, 0.3), q)

static func _solta(o: Vector3, q: String) -> void:
	Game.combate.fx.respingo(o, Vector3({"puxa": -1.0, "joga": 1.0, "pula": 0.0}[q], 1.0, 0.2), 2.6, 6, InkFx.AZUL, 0.07, 0.5)

## O passo corre pela roda como onda: quem está mais perto começa.
static func onda(q: String, l: Array, de: float, atraso := 0.13) -> void:
	l = l.filter(func(v: Variant) -> bool: return is_instance_valid(v) and v.visible); l.sort_custom(func(a: Villager, b: Villager) -> bool: return absf(a.global_position.x - de) < absf(b.global_position.x - de)); var arv := Game.get_tree()
	for v: Villager in l: await arv.create_timer(atraso, false).timeout; amigo(v, q)
