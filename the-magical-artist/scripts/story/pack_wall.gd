extends StoryScene
## Os três na parede (capítulo 28): o menino riscou o bando com a unha para não esquecer. O Sakray completa os dois que faltam, e eles saltam da parede. O Lobo vira Matilha.
## passo: {quem, x, antes, meio, depois}
const TAM := 3.2
const LOMBO := [[36, 112], [66, 84], [84, 78], [102, 86], [168, 100], [222, 58]]
func _cena(p: Dictionary) -> void:
	var b := DeepDark.aqui(); var n: Node3D = b.ocultos.bando; var v: Villager = m.gente[p.quem]; WolfHood.veste(v); var o := n.global_position; b.acha("bando"); b.preso = 0.9
	v.segue(0.0); v.poe(Vector3(p.x + 1.9, chao(p.x + 1.9), -0.7), -1.0); await j.vai_para(Vector3(p.x - 1.9, 0, 0.1), 2.4); j.vira(o); cam.cena(o + Vector3(0.1, 0.1, 11.6), o + Vector3(0.1, -1.25, 0), 1.0, 40.0); await falas(p.antes); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.16); var l: Array = []
	for q: Array in [[-4.0, 42.0, 0.40], [168.0, 44.0, 0.38]]: l.append(_macio(PackedVector2Array(LOMBO.map(func(a: Array) -> Vector2: return Vector2((q[0] + a[0] * q[2] - 128.0) / 256.0 * TAM, (128.0 - q[1] - a[1] * q[2]) / 256.0 * TAM)))))
	m.rito.sozinho = Game.auto; var nos: Array[WolfActor] = []
	await m.rito.conduz("lobo", plano, l, func(_u: float) -> void: pass, 0.55); Sound.toca("completo"); m.rito.guarda(); plano.queue_free(); fx.clarao(o + Vector3(0, 0.3, 0.3), 3.4, 0.5, 1.2, 1.4); await falas(p.meio); hud.cala()
	for k in 3:
		var w := WolfActor.new([0.62, 0.56, 0.92][k]); Game.nivel.add_child(w); w.perna(1.0); w.global_position = o + Vector3([-1.5, 1.5, 0.0][k], [0.5, 0.5, 0.7][k], 0.2); w.lado = [-1.0, 1.0, 1.0][k]; nos.append(w); var ate := Vector3(p.x + [-1.0, 1.15, 0.1][k], chao(p.x), [-0.5, -0.4, -1.5][k]); fx.respingo(w.global_position + Vector3(0, 0.3, 0.2), Vector3(0, 0.5, 1), 4.0, 16, InkFx.AZUL, 0.13, 0.8); w.salta(ate, 0.8, 0.6); Sound.toca("bote", -4.0, 0.9 + 0.12 * k); await espera(0.45)
	await espera(0.7); cam.cena(Vector3(p.x + 0.1, chao(p.x) + 1.75, 7.2), Vector3(p.x + 0.1, chao(p.x) + 0.95, -0.6), 0.9, 42.0); for w in nos: w.gesto("uiva")
	Sound.toca("uivo", 0.0, 0.85); v.gesto("comemora", 2.4); await espera(1.6); await falas(p.depois); hud.cala(); v._para()
	for w in nos: w.some(0.6)
	await m.rito.para_o_livro("lobo", nos[2].centro(), 1.4); for w in nos: w.queue_free()
	b.preso = -1.0; j.corpo.base("loco", 0.3)

static func _macio(p: PackedVector2Array) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in p.size() - 1: for k in 8: r.append(p[i].cubic_interpolate(p[i + 1], p[maxi(i - 1, 0)], p[mini(i + 2, p.size() - 1)], k / 8.0))
	r.append(p[-1]); return r
