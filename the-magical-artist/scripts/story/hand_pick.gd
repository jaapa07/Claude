class_name HandPick
extends HandGame
## Base dos pedidos em que o jogador aponta uma coisa no mundo ou risca uma direção: direcional e ataque, ou o dedo direto na tela.
const LILAS := Color("3a2470")
var _dedo: Dedo
var _solto := true

func robo() -> bool: return Game.auto or Game.pedido("robo") and not Game.pedido("maluco") and not Game.pedido("criterios")
func seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout; if not m.is_inside_tree(): await m.nunca
func com_dedo() -> void: _dedo = Dedo.new(); m.add_child(_dedo)
func sem_dedo() -> void: if is_instance_valid(_dedo): _dedo.queue_free()

## Espera ele escolher um dos pontos. `marca` recebe o escolhido da vez; com o dedo, o primeiro toque mostra e o segundo fica com ele (`direto`: o primeiro já fica).
func escolhe(pontos: Array, marca: Callable, quer := 0, direto := false) -> int:
	var i := 0; marca.call(0); _dedo.zera(); var t := 0.0
	while true:
		await passa(); t += dt()
		if robo() and t > 0.5:
			if i != quer: i = quer; marca.call(i); t = 0.0; continue
			return i
		var d := _dedo.pega(pontos); if d >= 0:
			if direto or d == i and t > 0.25: return d
			i = d; t = 0.0; marca.call(i); Sound.toca("vira", -10.0, 1.25)
		var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
		elif absf(dx) > 0.5 and _solto: _solto = false; i = posmod(i + int(signf(dx)), pontos.size()); t = 0.0; marca.call(i); Sound.toca("vira", -10.0, 1.25)
		if t > 0.2 and Input.is_action_just_pressed("atacar"): return i
	return 0

## Espera um risco: "direita", "esquerda", "cima" ou "baixo". O dedo passa na tela, ou direção e ataque.
func risco(certo: String, sopra: Callable) -> String:
	_dedo.zera(); var t := 0.0; var prox := 5.0
	while true:
		await passa(); t += dt()
		if robo() and t > 0.3: return certo
		if t > prox: prox += 5.0; sopra.call()
		if _dedo.risco != "": var r := _dedo.risco; _dedo.zera(); return r
		if Input.is_action_just_pressed("atacar"):
			var q := Game.direcao(); if q.length() > 0.45: return ("direita" if q.x > 0.0 else "esquerda") if absf(q.x) > absf(q.y) else ("baixo" if q.y > 0.0 else "cima")
	return certo

## O dedo (ou o mouse) fora dos botões: um toque num ponto, ou um risco reto.
class Dedo extends Node:
	var risco := ""
	var _de := Vector2.INF
	var _qual := -99
	var _toque := Vector2.INF
	func zera() -> void: risco = ""; _toque = Vector2.INF; _de = Vector2.INF
	func pega(pontos: Array) -> int:
		if _toque == Vector2.INF: return -1
		var q := _toque; _toque = Vector2.INF; var c := get_viewport().get_camera_3d(); var melhor := get_viewport().get_visible_rect().size.y * 0.20; var r := -1
		for i in pontos.size(): var l := c.unproject_position(pontos[i]).distance_to(q); if l < melhor: melhor = l; r = i
		return r
	func _no_botao(p: Vector2) -> bool:
		var c := Game.hud.toque; var q := c.get_global_transform_with_canvas().affine_inverse() * p; return c._bot.keys().any(func(a: String) -> bool: return c._tem(a) and q.distance_to(c._bot[a].c) < float(c._bot[a].r) * 1.1)
	func _input(e: InputEvent) -> void:
		if not (e is InputEventScreenTouch or e is InputEventMouseButton and e.device != InputEvent.DEVICE_ID_EMULATION): return
		var k: int = e.index if e is InputEventScreenTouch else -1
		if e.pressed:
			var b := Game.toque and _no_botao(e.position)
			if not b and _de == Vector2.INF: _de = e.position; _qual = k
		elif k == _qual and _de != Vector2.INF:
			var d: Vector2 = e.position - _de; var a := _de; _de = Vector2.INF; _qual = -99; var tam := get_viewport().get_visible_rect().size.y
			if d.length() < tam * 0.06: _toque = a
			elif a.x > get_viewport().get_visible_rect().size.x * 0.28: risco = ("direita" if d.x > 0.0 else "esquerda") if absf(d.x) > absf(d.y) else ("baixo" if d.y > 0.0 else "cima")
