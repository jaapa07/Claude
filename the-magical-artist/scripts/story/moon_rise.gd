extends StoryScene
## A lua que faltava. Um traço puxa a cor da noite do alto até os telhados; outro, em espiral, põe a lua no lugar.

const DIST := 9.0                              # metros até o papel do céu
const RAIO := 0.92

func _cena(_p: Dictionary) -> void:
	var o := j.global_position; var n := Game.nivel; var de := o + Vector3(-1.7, 0.85, 5.2); var olha := Vector3(0.20, 0.56, -1.0).normalized(); hud.cala(); cam.cena(de, de + olha * DIST, 2.0, 40.0); await espera(2.1); j.vira(de + olha * DIST)
	var b := Basis.looking_at(olha); var plano := Node3D.new(); m.mundo.add_child(plano); plano.global_transform = Transform3D(b, de + olha * DIST); var lugar := Vector2(1.05, 0.95); n.poe_lua(de, plano.to_global(Vector3(lugar.x, lugar.y, 0)), RAIO)
	var varre := PackedVector2Array(); var gira := PackedVector2Array()
	for i in 49: var u := i / 48.0; varre.append(Vector2(-2.9, 1.9).bezier_interpolate(Vector2(-0.9, 2.5), Vector2(1.6, 0.6), Vector2(2.5, -1.5), u))
	for i in 97: var u := i / 96.0; var a := PI * 0.5 - TAU * 2.6 * u; gira.append(lugar + Vector2(cos(a), sin(a)) * RAIO * lerpf(0.10, 0.96, sqrt(u)))
	Sound.toca("vento"); m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [varre, gira], _leva, 1.35); m.rito.guarda(); n.lua(1.0); n.noite(1.0, 0.3)
	Sound.toca("completo"); fx.clarao(plano.to_global(Vector3(lugar.x, lugar.y, 0.1)), 5.0, 1.0, 1.0, 1.2); cam.treme(0.15); await espera(0.9); cam.cena(de + Vector3(-0.6, 0.9, 2.4), o + Vector3(1.0, 2.1, 0), 3.0, 40.0); await espera(3.2); plano.queue_free()

func _leva(u: float) -> void:
	if u <= 0.5: Game.nivel.noite(smoothstep(0.0, 1.0, u * 2.0))
	else: Game.nivel.lua(u * 2.0 - 1.0)
