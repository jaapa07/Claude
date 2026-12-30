extends StoryScene
## A captura: ele não mata a fera. Abre o livro, o jogador fecha um círculo em volta dela e a tinta escorre para a página em branco.

const LACO := {"onca": [2.02, 1.32, 1.32, 6.8], "golem": [2.35, 1.78, 1.62, 9.3]}         # meia largura, meia altura, centro e distância da câmera
var _foi := 0

func _cena(p: Dictionary) -> void:
	var e := m.chefe_e; var pg := e.ficha.pagina; var c := j.corpo; var l := signf(e.global_position.x - j.global_position.x); if l == 0.0: l = 1.0
	var lugar := Vector3(e.global_position.x - l * (e.raio + 2.1), 0, 0.7); lugar.y = chao(lugar.x); var meio := (e.global_position + lugar) / 2.0; var d := 6.4 + e.alto * 0.9; cam.cena(meio + Vector3(-l * 1.6, 1.5, d), meio + Vector3(0, 0.55 + e.alto * 0.34, 0), 1.3, 36.0); await j.vai_para(lugar, 3.4); j.vira(e.global_position); c.olhar = e.centro(); await falas(p.get("antes", [])); hud.cala()
	await _circulo(e, pg, l)
	c.alvo_livro = 1.0; c.livro.alvo_luz = 1.6; c.livro.esvazia(1.0); c.base("loco", 0.3); c.gesto("guiar", 0.2); Sound.toca("captura"); e.param("energia", 2.4); fx.clarao(e.centro() + Vector3(0, 0, 0.6), e.alto * 2.2, 0.6, 0.9, 1.4); cam.treme(0.35); await espera(0.3)
	var f := FlyingDrawing.new(pg, 0.42); Game.combate.add_child(f); var alto := e.alto; var de2 := e.centro() + Vector3(0, 0, 0.6); e.morre(); cam.treme(0.4); await f.voa(de2, func() -> Vector3: return c.livro.centro() + Vector3(0, 0.12, 0), 1.0, Vector3(0, 0.9, 0.6), alto / 0.42 * 0.72); f.fim(); c.livro.esvazia(0.0); c.livro.alvo_luz = 2.0; Sound.toca("completo"); fx.clarao(c.livro.centro(), 2.6, 0.5, 1.2, 1.4); Game.ganha_pagina(pg); m.chefe_e = null; await espera(0.5)
	await hud.conquista.pagina(pg, "Imagem capturada"); c.solta_gesto(); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; await falas(p.get("depois", [])); hud.cala()

## Um traço só, em volta do corpo inteiro. Quanto mais ele fecha, mais a cor da Sombra sai da fera e corre para o livro.
func _circulo(e: InkEnemy, pg: String, l: float) -> void:
	var c := j.corpo; var o := e.global_position; var q: Array = LACO.get(e.tipo, [e.alto * 0.9, e.alto * 0.6, e.alto * 0.6, 4.3 + e.alto * 1.15]); var meio := o.lerp(j.global_position, 0.34); cam.cena(meio + Vector3(-l * 1.1, 1.35, q[3]), meio + Vector3(0, float(q[2]) - 0.02, 0), 0.9, 36.0); var n := Vector3(-l * 1.1, 0, q[3]) + meio - o; n.y = 0.0; n = n.normalized(); var plano := Node3D.new(); Game.combate.add_child(plano); var a := float(q[0]); var b := float(q[1])
	plano.global_transform = Transform3D(Basis.looking_at(-n), o + n * (e.raio * 0.8 + 0.2) + Vector3(0, q[2], 0)); var t := PackedVector2Array(); _foi = 0
	for i in 65: var g := PI * 0.5 + l * (0.5 - TAU * 1.03 * i / 64.0); t.append(Vector2(cos(g) * a, sin(g) * b))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [t], _escorre.bind(e, c), clampf(maxf(a, b) / 1.5, 0.7, 1.3), true); m.rito.guarda(); plano.queue_free()

func _escorre(u: float, e: InkEnemy, c: HeroBody) -> void:
	for k: String in InkEnemy.HOSTIL: e.param(k, (InkEnemy.HOSTIL[k] as Color).lerp(InkEnemy.AMIGO[k], smoothstep(0.15, 0.95, u)))
	e.param("energia", lerpf(0.35, 1.7, u))
	while _foi < int(u * 26.0): _foi += 1; var de := e.centro() + Vector3(randf_range(-1, 1) * e.raio * 1.2, randf_range(-0.45, 0.5) * e.alto, 0.4); fx.flui(de, func() -> Vector3: return c.livro.centro(), 2, 0.75, "tinta" if _foi % 3 != 0 else "luz", 0.13, 1.3); if _foi % 5 == 0: Sound.toca("fio", -12.0, 0.8 + 0.5 * u)
