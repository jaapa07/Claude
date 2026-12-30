class_name GloomEnemy
extends InkEnemy
## Breu: um pedaço de noite que coalhou no meio do caminho. Não ataca e não sai do lugar; no escuro nem existe para o golpe. Só quebra quando uma luz chega perto.

var _fase := randf() * TAU

func _molde() -> String: return "mancha_viva"
func _corpo() -> void: firme = 0.0; tres_quartos = true; _carrega(false)
func cores(_c: Dictionary) -> void: super.cores({"cor": Color("1a1240"), "borda": Color("6a4bd6"), "veio": Color("0a0618"), "plano": Color("1c1450"), "fundo": Color("060412"), "usa_tex": 0.0})
func _apanhou(_d: float) -> void: _fase += 1.4; Sound.toca("rosna", -14.0, 1.8)

func _pose(_dt: float) -> void:
	var s := Time.get_ticks_msec() * 0.001 + _fase; global_position.y = chao(); vel = Vector3.ZERO; var e := 0.08 * sin(s * 1.7); modelo.scale = Vector3(1.05 - e, 1.45 + e, 1.0 - e) * escala; modelo.rotation.y = 0.4 * sin(s * 0.6); param("solto", 0.16)
