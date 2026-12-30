class_name BrushStrike
extends Node3D
## O golpe do próprio pincel, antes de existir qualquer arma: dois arcos curtos de tinta. Quebra vasos, corta capim e estoura respingos.
## Tem a mesma cara do MindWeapon para o PlayerController (parada, freio, trava_lado, avanco, mira_yaw, solta, comanda).

const GOLPES := [{"clip": "gesto_1", "de": 1.90, "ate": -1.00}, {"clip": "gesto_2", "de": -1.10, "ate": 1.95}]
var v: Dictionary = Game.ajuste.pincelada
var dono: PlayerController
var bate := false
var t := 0.0
var avanco := Vector3.ZERO
var mira_yaw: Variant = null
var golpes := 0
var _n := 1
var _fila := false
var _dir := Vector3.RIGHT
var _ja := {}
var _ocioso := 9.0
var _a := 0.0                                   # ângulo do último trecho
var _pena := false                              # a pena está na mão por causa deste golpe
var _pingou := false
var _fitas: Array[InkTrail] = []

func _ready() -> void:
	top_level = true
	for i in 2: var f := InkTrail.new().estilo("tinta"); f.vida = float(v.rastro); f.max_pontos = 40; add_child(f); _fitas.append(f)

func parada() -> bool: return not bate
func guardando() -> bool: return false
func trava_lado() -> bool: return bate
func freio() -> float: return 0.42 if bate and dono.is_on_floor() else 1.0
func reinicia() -> void: for f in _fitas: f.limpa()
func solta() -> void: bate = false; avanco = Vector3.ZERO; mira_yaw = null; _fila = false; dono.corpo.solta_gesto(); dono.corpo.set("pincel", Vector3.INF)

func comanda(apertou: bool, _segura: bool, _guarda: bool) -> void:
	if not apertou: return
	if bate: _fila = t > float(v.dur) * 0.35
	else: _golpe()

func _golpe() -> void:
	_n = 1 - _n if _ocioso < 0.5 else 0; bate = true; t = 0.0; golpes += 1; _fila = false; _ja.clear(); _ocioso = 0.0; _pingou = false; avanco = Vector3.ZERO; _dir = Vector3(dono.lado, 0, 0); var p := dono.global_position; var alc := float(v.alcance); var onde := Vector3.INF; var folga := 0.0
	var e := Game.combate.alvo_de(p, dono.lado, 3.4)
	if e: onde = e.centro(); folga = e.raio
	elif Game.combate.coisas: var d := Game.combate.coisas.perto(p, dono.lado, 2.6); if not d.is_empty(): onde = d.no.position; folga = d.r
	if onde.is_finite():
		var d := onde - p; d.y = 0.0; var l := d.length() - folga
		if d.length() > 0.1: _dir = d.normalized(); if absf(d.x) > 0.15: dono.lado = signf(d.x)
		if l > alc - 0.35: avanco = _dir * clampf((l - alc + 0.55) * 6.5, 0.0, 7.5)
	elif Game.direcao().length() > 0.2: avanco = _dir * 2.4
	mira_yaw = clampf(absf(atan2(_dir.x, _dir.z)), deg_to_rad(40), deg_to_rad(125)) * dono.lado; var g: Dictionary = GOLPES[_n]; _a = g.de; _fitas[_n].limpa(); var c := dono.corpo; c.gesto(g.clip, 0.05, 0.38 / float(v.dur)); if c.alvo_pena < 0.5: c.alvo_pena = 1.0; _pena = true
	c.pena_visivel = maxf(c.pena_visivel, 0.6) if _pena else c.pena_visivel; Sound.toca("pincel", -1.0, randf_range(0.92, 1.1) * (1.0 if _n == 0 else 1.12)); if not dono.is_on_floor(): dono.velocity.y = maxf(dono.velocity.y, 0.8)

func _ponto(a: float, r: float) -> Vector3: return dono.global_position + Vector3(0, 1.0, 0) + _dir * 0.24 + (_dir * cos(a) + Vector3.UP * sin(a)) * r + Vector3(0, 0, 0.16 + 0.20 * cos(a * 0.8))

func _process(dt: float) -> void:
	_ocioso += dt
	if _pena and (_ocioso > 1.5 or Game.cena): _pena = false; if not Game.cena: dono.corpo.alvo_pena = 0.0
	if not bate: return
	t += dt; _ocioso = 0.0; var g: Dictionary = GOLPES[_n]; var u := clampf(t / float(v.dur), 0.0, 1.0); var e := smoothstep(0.12, 0.78, u); var a := lerpf(g.de, g.ate, e); var r := float(v.alcance) - 0.24; var f := _fitas[_n]; var de := dono.global_position
	if u > 0.5: avanco = avanco.move_toward(Vector3.ZERO, dt * 42.0)
	if absf(a - _a) > 0.001:
		var n := clampi(int(absf(a - _a) / 0.20) + 1, 1, 8)
		for k in n:
			var q := lerpf(_a, a, float(k + 1) / n); var m := (q - float(g.de)) / (float(g.ate) - float(g.de)); f.ponto(_ponto(q, r * (0.80 + 0.20 * sin(PI * m))), 0.50 * (0.30 + 0.70 * sin(PI * clampf(m * 0.92 + 0.06, 0.0, 1.0))), 1.0 - 0.35 * m)
			if m > 0.10 and m < 0.94: Game.combate.arma_toca(_ponto(q, r * 0.30), _ponto(q, r), 0.26, float(v.dano), 2.2, _ja, de, false, "")
		_a = a; dono.corpo.set("pincel", _ponto(a, r)); if e > 0.45 and not _pingou: _pingou = true; Game.combate.fx.respingo(_ponto(a, r), _dir + Vector3(0, 0.5, 0.2), 3.4, 10, InkFx.AZUL, 0.075, 0.5)
	if u < 1.0: return
	if _fila: _golpe()
	else: bate = false; avanco = Vector3.ZERO; mira_yaw = null; dono.corpo.solta_gesto(); dono.corpo.set("pincel", Vector3.INF)
