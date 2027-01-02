class_name MirrorStroke
extends RefCounted
## O traço ao contrário (capítulo 25): ele risca no vidro do espelho, e a tinta anda para o outro lado da mão. Ninguém erra: só o rumo conta, com folga, e quem para muito tempo vê o traço terminar sozinho (BrushGesture, `espelho`).

const GANCHO := [[-1.05, -0.35], [-0.95, 0.35], [-0.35, 0.75], [0.25, 0.45], [0.30, -0.20], [-0.10, -0.50], [-0.40, -0.20], [-0.10, 0.10]]
static var feitos := 0

## Uma linha macia por pontos soltos.
static func linha(pts: Array, s := 1.0, k := 1.0) -> PackedVector2Array:
	var c := Curve2D.new(); var n := pts.size()
	for i in n:
		var a := Vector2(pts[maxi(i - 1, 0)][0], pts[maxi(i - 1, 0)][1]); var b := Vector2(pts[mini(i + 1, n - 1)][0], pts[mini(i + 1, n - 1)][1]); var t := (b - a) / 6.0 * k; c.add_point(Vector2(pts[i][0] * s, pts[i][1]) * k, Vector2(-t.x * s, -t.y), Vector2(t.x * s, t.y))
	return c.tessellate_even_length(4, 0.06)

## `x`: o centro do vão; `s`: 1 se ele está à esquerda. `leva(u)` recebe de 0 a 1.
static func risca(no: Node, x: float, s: float, pts: Array, leva := Callable(), alto := 1.45, k := 1.0) -> void:
	var m := Game.missoes; var j := Game.jogador; var y := Game.nivel.altura(x); var px := x - s * 1.7; Game.cam.cena(Vector3(x - s * 0.5, y + 1.9, 5.6), Vector3(x - s * 0.35, y + 1.25, -3.2), 0.5, 42.0)
	if absf(j.global_position.x - px) < 5.0: await j.vai_para(Vector3(px, y, -1.7), 4.6)
	j.vira(Vector3(x, y, -4.0)); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = Vector3(x, y + alto, Mirror.PAREDE + 0.28)
	if feitos == 0 and not Game.auto: Game.hud.palavras.diz("no espelho, a mão vai para o outro lado", Vector3(x, y + 3.0, -3.0), Color("bfe6ff"), 36)
	feitos += 1; m.rito.sozinho = Game.auto; m.rito.espelho = true; m.rito.cores = [Color(0.45, 0.80, 1.0), Color(1, 1, 1)]; await m.rito.conduz("", plano, [linha(pts, s, k)], leva if leva.is_valid() else func(_u: float) -> void: pass, 0.8 * k); m.rito.cores = []; m.rito.espelho = false; plano.queue_free()
