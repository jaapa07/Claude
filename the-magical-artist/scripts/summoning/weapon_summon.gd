class_name WeaponSummon
extends SummonAI
## Arma gigante que luta sozinha, movida pela mente do Sakray: paira ao lado dele e corta quem chega perto.

var arma: InkWeapon
var _ja := {}
var _n := 0
var _pos := Vector3.INF
var _q := Quaternion.IDENTITY
var _al: InkEnemy
var _dir := Vector3.RIGHT
var _pausa := 0.35

func _corpo() -> void:
	rotation = Vector3.ZERO; arma = InkWeapon.new(pagina); add_child(arma); arma.scale = Vector3.ONE * ficha.escala; arma.rastro.vida = 0.34; arma.rastro.max_pontos = 80; mats = arma.mats; _pos = global_position + Vector3(0, 1.6, 0)

func centro() -> Vector3: return arma.global_position if arma else global_position

func _aqui() -> Vector3:
	var c := casa() if ordem != "caca" else Vector3(_pos.x, 0, 0)
	c.y = Game.nivel.altura(c.x); return c

func _age(dt: float) -> void:
	var j := Game.jogador; var alvo_p: Vector3; var q: Quaternion; var k := 7.0; var corta := false; var up := Vector3.UP; var face := Vector3(0, 0, 1); _pausa -= dt
	if estado == "segue":
		alvo_p = _aqui() + Vector3(-j.lado * 1.15, 2.05 + 0.10 * sin(t * 2.0), -0.35); q = Quaternion(Vector3(0, 0, 1), deg_to_rad(-14.0 * j.lado + 4.0 * sin(t * 1.4))) * Quaternion(up, t * 0.6)
		_al = Game.combate.alvo_de(j.global_position, j.lado, 7.5) if ordem == "comigo" else alvo()
		if _al and _pausa <= 0.0: _n = (_n + 1) % 3; _ja.clear(); lado = signf(_al.global_position.x - _aqui().x); if lado == 0.0: lado = j.lado
		if _al and _pausa <= 0.0: _dir = Vector3(lado, 0, 0); muda("corta"); Sound.toca("corte", -1.0, 0.75)
	else:
		var f := t / 0.46; var e := smoothstep(0.12, 0.78, f); k = 34.0; corta = f > 0.16 and f < 0.84
		if is_instance_valid(_al) and _al.vivo(): _pos = _pos
		var c: Vector3 = (_al.global_position if is_instance_valid(_al) else j.global_position + _dir * 3.0); c.y = Game.nivel.altura(c.x)
		var a := [lerpf(2.3, -0.7, e), lerpf(-0.6, 2.6, e), lerpf(2.9, -0.9, e)][_n] as float; var r := _dir * cos(a) + up * sin(a)
		if _n == 2: r = (_dir * cos(a * 1.1) + Vector3(0, 0, 1) * sin(a * 1.1)).normalized(); alvo_p = c - _dir * 1.2 + up * 0.95 + r * 1.3; q = MindWeapon._ori(r, up)
		else: alvo_p = c - _dir * 1.25 + up * 1.15 + r * 1.35 + face * 0.25; q = MindWeapon._ori(r, face)
		if f >= 1.0: _pausa = 0.42; muda("segue")
	var p0 := _pos; var q0 := _q; var w := 1.0 - exp(-dt * k); _pos = _pos.lerp(alvo_p, w); _q = q0.slerp(q, w).normalized(); arma.global_transform = Transform3D(Basis(_q).scaled(Vector3.ONE * ficha.escala), _pos); global_position = global_position.lerp(Vector3(_pos.x, 0, _pos.z), 0.0)
	if estado != "corta": return
	var pt: float = InkWeapon.TIPOS[pagina].ponta * ficha.escala; var bs: float = InkWeapon.TIPOS[pagina].base * ficha.escala; var ns := clampi(int(q0.angle_to(_q) / 0.16) + int(p0.distance_to(_pos) / 0.35) + 1, 1, 9)
	for i in ns:
		var u := float(i + 1) / ns; var qq := q0.slerp(_q, u); var pp := p0.lerp(_pos, u); var eixo := qq * up; arma.rastro.ponto(pp + eixo * pt * 0.8, 0.85, 0.9, eixo)
		if corta and (i % 2 == ns % 2 or ns < 3): Game.combate.arma_toca(pp + eixo * bs * 0.4, pp + eixo * pt, 0.4, ficha.dano, 4.0, _ja, Game.jogador.global_position, true, pagina)
