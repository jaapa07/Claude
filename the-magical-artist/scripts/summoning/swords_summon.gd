class_name SwordsSummon
extends SummonAI
## As Espadas Flutuantes (capítulo 25): três lâminas de pé no ar, em leque nas costas dele. Uma por vez, elas voam, atravessam o monstro e voltam; quando ele ataca, a próxima sai na hora.
## Vieram do outro lado do espelho: são a única página que acha quem só existe no reflexo.
const N := 3
const VOO := 0.34                              # segundos até o alvo
const VOLTA := 0.42
const PAUSA := 0.95                            # descanso de cada lâmina
const LONGE := 9.0
var _l: Array = []                             # {arma, e: estado, t, de, al, ja, dir, pos}
var _vez := 0
var _fila := 0.5
var _batia := false

func _corpo() -> void:
	rotation = Vector3.ZERO
	for i in N:
		var a := InkWeapon.new("espada"); add_child(a); a.top_level = true; a.scale = Vector3.ONE * ficha.escala; a.rastro.vida = 0.22; a.rastro.max_pontos = 34; mats.append_array(a.mats)
		_l.append({"arma": a, "e": "leque", "t": 0.3 * i, "de": Vector3.ZERO, "al": null, "ja": {}, "dir": Vector3.RIGHT, "pos": _lugar(i) + Vector3(0, 1.2, 0)})
func centro() -> Vector3: return _l[1].pos if _l.size() > 1 else global_position

func _lugar(i: int) -> Vector3:
	var o := casa(); o.y = Game.nivel.altura(o.x); var j := Game.jogador; var k := i - (N - 1) * 0.5; return o + Vector3(-j.lado * 0.55 + k * 0.62, 1.85 - 0.16 * absf(k) + 0.07 * sin(t * 2.2 + i * 1.7), -0.55)

## O mais perto, inclusive quem só se vê no espelho.
func _quem() -> InkEnemy:
	var de := casa().x if ordem != "caca" else centro().x; var l := LONGE if ordem != "caca" else 40.0; var melhor: InkEnemy = null
	for e in Game.combate.inimigos: if e.vivo() and e.alvejavel and e.hostil and absf(e.global_position.x - de) < l: l = absf(e.global_position.x - de); melhor = e
	return melhor

func _age(dt: float) -> void:
	var j := Game.jogador; global_position = casa(); _fila -= dt; var bate_agora: bool = j.arma.estado == MindWeapon.GOLPE; if bate_agora and not _batia: _fila = minf(_fila, 0.05)
	_batia = bate_agora; var up := Vector3.UP
	if _fila <= 0.0:
		var s: Dictionary = _l[_vez]; var e := _quem()
		if e and s.e == "leque" and s.t > PAUSA: s.e = "voa"; s.t = 0.0; s.de = s.pos; s.al = e; s.ja = {}; s.dir = (e.centro() - s.pos).normalized(); _vez = (_vez + 1) % N; _fila = 0.30; Sound.toca("corte", -5.0, 1.35 + 0.1 * _vez)
		else: _fila = 0.06
	for i in N:
		var s: Dictionary = _l[i]; var a: InkWeapon = s.arma; s.t += dt; var antes: Vector3 = s.pos; var casa_i := _lugar(i); var q := a.global_basis.get_rotation_quaternion(); var leque := Quaternion(Vector3(0, 0, 1), deg_to_rad(-16.0 * (i - 1)))
		match s.e:
			"leque": s.pos = antes.lerp(casa_i, 1.0 - exp(-dt * 11.0)); q = q.slerp(leque, 1.0 - exp(-dt * 12.0))
			"voa":
				var fim: Vector3 = s.al.centro() if is_instance_valid(s.al) else s.de + s.dir * 5.0; var u := smoothstep(0.0, 1.0, s.t / VOO); s.pos = (s.de as Vector3).lerp(fim + s.dir * 0.9, u) + Vector3(0, 0.35 * sin(PI * u), 0.25 * sin(PI * u)); q = MindWeapon._ori(s.dir, Vector3(0, 0, 1))
				if u > 0.35: _corta(s, antes)
				if s.t >= VOO: s.e = "volta"; s.t = 0.0; s.de = s.pos
			"volta":
				var u := smoothstep(0.0, 1.0, s.t / VOLTA); s.pos = (s.de as Vector3).lerp(casa_i, u) + Vector3(0, 1.1 * sin(PI * u), -0.4 * sin(PI * u)); q = q.slerp(leque, u) * Quaternion(Vector3(0, 0, 1), dt * 14.0 * (1.0 - u)); if s.t >= VOLTA: s.e = "leque"; s.t = 0.0
		a.global_transform = Transform3D(Basis(q.normalized()).scaled(Vector3.ONE * ficha.escala), s.pos); if s.e != "leque": a.rastro.ponto(s.pos + (q * up) * 0.5 * ficha.escala, 0.34, 0.9, q * Vector3.RIGHT)

func _corta(s: Dictionary, de: Vector3) -> void:
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if s.ja.has(e) or not e.vivo() or not e.alvejavel: continue
		var p := Geometry3D.get_closest_point_to_segment(e.centro(), de, s.pos + s.dir * 0.6); if p.distance_to(e.centro()) > e.raio + 0.6: continue
		s.ja[e] = true; Game.combate.acerta(e, ficha.dano, 2.2, p, de, true, pagina)
