extends SummonAI
## A página Âncora: cai do alto em quem está mais perto, prende no chão e puxa os de perto para ela. Depois sobe e procura outro.
## Prende por `PRENDE` segundos (chefes só ficam lentos). A corrente sobe até sair da tela.

const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const ALTO := 7.5
const CAI := 0.42
const PRENDE := 3.0
const PUXA := 4.6                              # de quão longe ela puxa
const RAIO := 1.5
var _no: MeshInstance3D
var _elos: MeshInstance3D
var _al: InkEnemy
var _onde := Vector3.ZERO
var _gira := 0.0
var _treme := 0.0
var quedas := 0

func _corpo() -> void:
	rotation = Vector3.ZERO; _no = FORMAS.peca("ancora", mats, 2.4); _no.scale = Vector3.ONE * ficha.escala; add_child(_no); _elos = FORMAS.peca("corrente", mats, 1.6); add_child(_elos); for k in 2: var e := FORMAS.peca("corrente", mats, 1.6); e.position.y = 2.58 * (k + 1); _elos.add_child(e)
	_elos.scale = Vector3.ONE * ficha.escala; _onde = global_position; muda("mira")

func centro() -> Vector3: return global_position + Vector3(0, 0.9, 0)

## O alvo é o mais perto ainda livre: a cópia escolhe outro.
func _acha() -> InkEnemy:
	var melhor: InkEnemy = null; var nota := 11.0; var de := casa()
	for e in Game.combate.inimigos:
		if not e.vivo() or not e.alvejavel or not e.hostil: continue
		var l := absf(e.global_position.x - de.x) + (6.0 if e.preso() else 0.0); if l < nota: nota = l; melhor = e
	return melhor

func _entra(e: String) -> void:
	match e:
		"mira":
			_al = _acha(); var j := Game.jogador; _onde = Vector3(_al.global_position.x, 0, _al.global_position.z) if _al else Vector3(j.global_position.x + j.lado * 2.6, 0, 0.0); if duplo and _al == null: _onde.x += j.lado * 1.4
			_onde.y = Game.nivel.altura(_onde.x); Sound.toca("corda", -9.0, 0.7)
		"cai": Sound.toca("estocada", -5.0, 0.6)

func _age(dt: float) -> void:
	_treme = maxf(_treme - dt * 3.0, 0.0); var y := ALTO
	match estado:
		"mira":
			if is_instance_valid(_al) and _al.vivo(): _onde.x = _al.global_position.x; _onde.z = _al.global_position.z
			elif t > 0.1: var n := _acha(); if n: _al = n
			if t < dt * 1.5 or fmod(t, 0.16) < dt: Game.combate.fx.onda(Vector3(_onde.x, Game.nivel.altura(_onde.x) + 0.05, _onde.z), 1.3, Color("5fa8ff"), 0.35, 0.10)
			if t > 0.38: muda("cai")
		"cai":
			if t < CAI * 0.6 and is_instance_valid(_al) and _al.vivo(): _onde.x = lerpf(_onde.x, _al.global_position.x, 1.0 - exp(-dt * 12.0)); _onde.z = lerpf(_onde.z, _al.global_position.z, 1.0 - exp(-dt * 12.0))
			y = ALTO * (1.0 - pow(minf(t / CAI, 1.0), 2.2)); if t >= CAI: _bate(); muda("presa"); y = 0.0
		"presa":
			y = -0.12; _puxa(dt); if t > PRENDE or resta < 0.7: muda("sobe"); Sound.toca("corda", -8.0, 0.8)
		"sobe":
			y = ALTO * pow(minf(t / 0.55, 1.0), 2.0); if t > 0.55: if resta > 1.4: muda("mira")
	_onde.y = Game.nivel.altura(_onde.x); global_position = _onde + Vector3(0, y, 0); _gira = 0.22 * sin(t * 3.0) if estado == "presa" else _gira + dt * 1.4; _no.rotation = Vector3(0, 0.35 + _gira * 0.3, 0.10 * _treme * sin(t * 42.0)); _elos.position = Vector3(0, 1.80 * ficha.escala, 0); _elos.rotation.z = 0.05 * sin(t * 2.2) + 0.10 * _treme * sin(t * 30.0)

func _bate() -> void:
	quedas += 1; _treme = 1.0; var p := _onde; p.y = Game.nivel.altura(p.x); global_position = p; var c := Game.combate; bate(p + Vector3(0, 0.6, 0), RAIO, ficha.dano, 1.0)
	for e: InkEnemy in c.inimigos: if e.vivo() and e.hostil and e.centro().distance_to(p + Vector3(0, 0.6, 0)) < RAIO + e.raio: e.prende(PRENDE)
	if c.coisas: c.coisas.estoura(p, RAIO)
	Game.cam.treme(0.7); Sound.toca("ancora", 0.0, randf_range(0.95, 1.05)); c.fx.onda(p + Vector3(0, 0.05, 0), 3.2, Color("5fa8ff"), 0.6, 0.20); c.fx.mancha(p, 2.6, InkFx.AZUL, 3.5); c.fx.respingo(p + Vector3(0, 0.2, 0), Vector3.UP, 7.0, 26, InkFx.AZUL, 0.18, 0.8)

## Os comuns de perto são arrastados até a âncora; quem voa é trazido ao chão.
func _puxa(dt: float) -> void:
	for e: InkEnemy in Game.combate.inimigos:
		if not e.vivo() or not e.hostil or e.chefe(): continue
		var d := _onde - e.global_position; d.y = 0.0; var l := d.length(); if l > PUXA + e.raio: continue
		if e.preso() and e.global_position.y > e.chao() + 0.02: e.global_position.y = move_toward(e.global_position.y, e.chao(), dt * 6.0)
		if t < 0.9 and l > 0.55 + e.raio: e.global_position += d / l * minf(l - 0.55 - e.raio, dt * 6.5); if l < 1.6 + e.raio: e.prende(PRENDE - t)
