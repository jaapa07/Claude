class_name EyeEnemy
extends InkEnemy
## Olho da Tinta: flutua longe, mira e cospe orbes. O orbe devolvido pela arma girando o derruba.

var _fase := randf() * TAU
var _dist := 5.2
var _alto := 1.55
var _troca := 1.6
var _desvio := 0.0

func _corpo() -> void:
	tres_quartos = true
	_carrega()

func _entra(e: String) -> void:
	match e:
		"espera": _troca = randf_range(1.0, 2.0); _dist = randf_range(4.2, 6.2); _desvio = randf_range(-1.4, 1.4)
		"mira": Sound.toca("mira", -5.0)
		"atira":
			var p := centro() + (Game.jogador.centro() - centro()).normalized() * 0.7; Game.combate.atira(p, Game.jogador.centro(), ficha.dano, 7.0, self); Game.combate.fx.clarao(p, 1.8, 0.2, 1.2); Sound.toca("orbe"); vel -= (Game.jogador.centro() - centro()).normalized() * 3.5

func _ia(dt: float) -> void:
	var j := Game.jogador.global_position; var d := ate_jogador()
	match estado:
		"espera":
			var s := -signf(d.x) if absf(d.x) > 0.3 else 1.0; var quer := Vector3(j.x + s * _dist, 0, clampf(_desvio, -2.2, 2.0)); var v := quer - global_position; v.y = 0.0
			vel = vel.lerp(v.limit_length(ficha.velocidade), 1.0 - exp(-dt * 2.5))
			if t > _troca and absf(d.x) < 9.0: muda("mira")
		"mira":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 5.0)); param("energia", 1.0 + 3.2 * smoothstep(0.0, 0.7, t)); modelo.scale = Vector3.ONE * escala * (1.0 + 0.10 * sin(t * 40.0) * t)
			if t > 0.75: param("energia", 1.0); muda("atira")
		"atira":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 4.0))
			if t > 0.5: muda("espera")
		"tonto":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 4.0)); _alto = lerpf(_alto, 0.7, 1.0 - exp(-dt * 6.0))
			if t > 1.0: muda("espera")

func _apanhou(d: float) -> void:
	param("energia", 1.0); modelo.scale = Vector3.ONE * escala
	if vida > 0.0: muda("tonto" if d > 15.0 else ("espera" if estado != "tonto" else "tonto"))

func _pose(dt: float) -> void:
	if estado != "tonto" and not _morto: _alto = lerpf(_alto, 1.55, 1.0 - exp(-dt * 2.0))
	if _morto: _alto = maxf(_alto - dt * 1.6, 0.0)
	global_position.y = chao() + _alto + 0.16 * sin(Time.get_ticks_msec() * 0.0022 + _fase); vira_para(Game.jogador.centro(), dt, 7.0); param("solto", 0.10)
	modelo.rotation.z = 0.10 * sin(Time.get_ticks_msec() * 0.0013 + _fase)
