class_name StainEnemy
extends InkEnemy
## Mancha Viva: pula atrás do Sakray, se encolhe e dá o bote. Vencida, se parte em duas menores.

var pequena := false
var _vy := 0.0
var _y := 0.0
var _est := 0.0                                # estica (+) e achata (-)
var _est_v := 0.0
var _bateu := false
var _pulou := false                            # já saiu do chão: com poucos quadros por segundo o tempo não serve para saber
var _alvo := Vector3.ZERO
var _espera := 0.4
var _pulo := 3.6                               # impulso do pulinho e do bote
var _salto := 4.4
var _prepara := 0.50                           # segundos encolhida antes do bote
var _folego := 0.75                            # segundos parada depois dele

func _pode_atacar() -> bool: return true

func _corpo() -> void:
	tres_quartos = true
	_carrega()

func _entra(e: String) -> void:
	match e:
		"espera": _espera = randf_range(0.15, 0.7)
		"pula": _pulou = false
		"arma": Sound.toca("rosna", -8.0, 1.5)
		"bote":
			_bateu = false; var d := _alvo - global_position; d.y = 0.0; vel = d.normalized() * clampf(d.length() / (_salto / 12.2), 3.0, 9.5); _vy = _salto; _est_v = 9.0; Sound.toca("bote", -4.0)

func _ia(dt: float) -> void:
	var d := ate_jogador(); d.y = 0.0; var l := d.length(); var no_chao := _y <= 0.001
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0)
			if t > _espera: muda("pula" if l > 2.6 or randf() < 0.25 or not _pode_atacar() else "arma")
		"pula":
			if no_chao and not _pulou: _pulou = true; t = minf(t, 0.05); _vy = _pulo; _est_v = 6.0; var a := randf_range(-0.5, 0.5); vel = d.normalized().rotated(Vector3.UP, a) * ficha.velocidade * (1.3 if pequena else 1.0) * (1.0 if l > 1.6 else -0.6)
			elif no_chao and t > 0.12: vel = Vector3.ZERO; _est_v = -7.0; muda("espera"); _espera = randf_range(0.10, 0.35)
		"arma":
			vel = vel.move_toward(Vector3.ZERO, dt * 14.0); _alvo = alvo_pos(); param("energia", 1.0 + 3.0 * t); _est_v -= dt * 26.0
			if t > _prepara: param("energia", 1.0); muda("bote")
		"bote":
			if not _bateu and Game.combate.golpe_em(global_position + Vector3(0, 0.45, 0), raio + 0.12, ficha.dano * (0.6 if pequena else 1.0), global_position - vel) != "longe": _bateu = true; vel *= -0.35
			if no_chao and t > 0.15: vel *= 0.2; _est_v = -9.0; muda("recupera")
		"recupera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0)
			if t > _folego: muda("espera")
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 7.0)
			if t > 0.38: muda("espera")

func _apanhou(_d: float) -> void:
	_est_v = -6.0; param("energia", 1.0)
	if estado != "bote" and vida > 0.0: muda("tonta"); _vy = 2.0

func derruba(seg := 1.1) -> void: if vivo() and estado != "nasce": muda("tonta"); t = 0.38 - seg; _est_v = -9.0

func _vencido() -> void:
	if not pequena:
		for s: float in [-1.0, 1.0]:
			var e := Game.combate.cria("mancha_viva", global_position + Vector3(s * 0.35, 0, 0.1 * s), {"pequena": true, "escala": 0.58, "arena": arena}) as StainEnemy
			e._some = 0.3; e.vel = Vector3(s * 3.4, 0, randf_range(-1, 1)); e._vy = 4.0
	morre()

func _pose(dt: float) -> void:
	if estado != "nasce": _vy -= 15.0 * dt; _y = maxf(_y + _vy * dt, 0.0); if _y <= 0.0: _vy = maxf(_vy, 0.0)
	_est_v += (-_est * 190.0 - _est_v * 11.0) * dt; _est = clampf(_est + _est_v * dt, -0.42, 0.5)
	global_position.y = chao() + _y; vira_para(alvo_pos(), dt, 6.0); var e := 1.0 + _est; modelo.scale = Vector3(escala / sqrt(e), escala * e, escala / sqrt(e))
	param("solto", 0.09); var v := vel.rotated(Vector3.UP, -rotation.y); param("curva", Vector3(-v.x, 0, -v.z) * 0.035); param("altura", 1.0)
