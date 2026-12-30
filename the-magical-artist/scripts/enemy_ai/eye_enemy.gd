class_name EyeEnemy
extends InkEnemy
## Olho da Tinta: flutua longe, mira e cospe orbes. O orbe devolvido pela arma girando o derruba.
## De noite ele odeia luz: vai até uma lanterna acesa e sopra até apagar. Para soprar, precisa entrar nela, e aí o golpe pega.

var _fase := randf() * TAU
var _dist := 5.2
var _alto := 1.55
var _troca := 1.6
var _desvio := 0.0
var lampada: Node3D = null                     # a que ele quer apagar
var _lado_dela := 1.0
var _puxa := 0.0

func _corpo() -> void:
	tres_quartos = true
	_carrega()

func _entra(e: String) -> void:
	match e:
		"espera": _troca = randf_range(1.0, 2.0); _dist = randf_range(4.2, 6.2); _desvio = randf_range(-1.4, 1.4)
		"mira": Sound.toca("mira", -5.0)
		"vai": _lado_dela = signf(global_position.x - lampada.global_position.x) if absf(global_position.x - lampada.global_position.x) > 0.3 else 1.0
		"sopra": Sound.toca("puxa_ar", -2.0); _puxa = 0.0
		"atira":
			var p := centro() + (Game.jogador.centro() - centro()).normalized() * 0.7; Game.combate.atira(p, Game.jogador.centro(), ficha.dano, 7.0, self); Game.combate.fx.clarao(p, 1.8, 0.2, 1.2); Sound.toca("orbe"); vel -= (Game.jogador.centro() - centro()).normalized() * 3.5

func _ia(dt: float) -> void:
	var j := Game.jogador.global_position; var d := ate_jogador()
	if estado == "espera" and _de_noite() and t > 0.5: lampada = Game.missoes.noite.para_soprar(self); if lampada: muda("vai")
	if estado in ["vai", "sopra"] and (not is_instance_valid(lampada) or lampada.estado != "acesa"): lampada = null; _troca = 0.8; muda("espera")
	match estado:
		"espera":
			var s := -signf(d.x) if absf(d.x) > 0.3 else 1.0; var quer := Vector3(j.x + s * _dist, 0, clampf(_desvio, -2.2, 2.0)); var v := quer - global_position; v.y = 0.0
			vel = vel.lerp(v.limit_length(ficha.velocidade), 1.0 - exp(-dt * 2.5))
			if t > _troca and absf(d.x) < 9.0: muda("mira")
		"vai":
			var v := lampada.global_position + Vector3(_lado_dela * 1.35, 0, 1.1) - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(ficha.velocidade * 1.5), 1.0 - exp(-dt * 3.0))
			if v.length() < 0.35: muda("sopra")
		"sopra":                                                                          # puxa o ar, incha e sopra: é a hora de acertar nele
			var s := float(Game.ajuste.noite.sopro); vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 5.0)); param("energia", 1.0 + 1.6 * smoothstep(0.0, s, t)); modelo.scale = Vector3.ONE * escala * (1.0 + 0.20 * smoothstep(0.0, s * 0.6, t) + 0.03 * sin(t * 34.0)); _puxa -= dt
			if _puxa <= 0.0: _puxa = 0.14; var l := lampada.global_position + Vector3(0, 1.7, 0.3); Game.combate.fx.flui(centro() + Vector3(-_lado_dela * 0.4, 0, 0.2), func() -> Vector3: return l, 1, 0.4, "tinta", 0.07, 0.25)
			if t > s: param("energia", 1.0); modelo.scale = Vector3.ONE * escala; lampada.apaga(); Game.cam.treme(0.2); lampada = null; _troca = 1.4; muda("espera"); t = -1.2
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
	param("energia", 1.0); modelo.scale = Vector3.ONE * escala; lampada = null
	if vida > 0.0: muda("tonto" if d > 15.0 else ("espera" if estado != "tonto" else "tonto"))

func derruba(seg := 1.1) -> void: if vivo() and estado != "nasce": lampada = null; muda("tonto"); t = 1.0 - seg

func _pose(dt: float) -> void:
	if estado != "tonto" and not _morto: _alto = lerpf(_alto, 1.55, 1.0 - exp(-dt * 2.0))
	if _morto: _alto = maxf(_alto - dt * 1.6, 0.0)
	global_position.y = chao() + _alto + 0.16 * sin(Time.get_ticks_msec() * 0.0022 + _fase); vira_para(lampada.global_position if is_instance_valid(lampada) else Game.jogador.centro(), dt, 7.0); param("solto", 0.10)
	modelo.rotation.z = 0.10 * sin(Time.get_ticks_msec() * 0.0013 + _fase)
