extends StoryScene
## A captura: ele não mata a fera. Abre o livro e a tinta dela escorre para a página em branco.

func _cena(p: Dictionary) -> void:
	var e := m.chefe_e; var pg := e.ficha.pagina; var c := j.corpo; var l := signf(e.global_position.x - j.global_position.x); if l == 0.0: l = 1.0
	var lugar := Vector3(e.global_position.x - l * (e.raio + 2.1), 0, 0.7); lugar.y = chao(lugar.x); var meio := (e.global_position + lugar) / 2.0; var d := 6.4 + e.alto * 0.9; cam.cena(meio + Vector3(-l * 1.6, 1.5, d), meio + Vector3(0, 0.55 + e.alto * 0.34, 0), 1.3, 36.0); await j.vai_para(lugar, 3.4); j.vira(e.global_position); c.olhar = e.centro(); await falas(p.get("antes", [])); hud.cala()
	c.alvo_livro = 1.0; c.livro.folheia(pg, 4, 0.9); c.livro.alvo_luz = 1.6; c.gesto("guiar", 0.2); Sound.toca("livro"); await espera(0.55); c.livro.esvazia(1.0); e.cores(InkEnemy.AMIGO); e.param("energia", 2.4); Sound.toca("captura"); fx.clarao(e.centro() + Vector3(0, 0, 0.6), e.alto * 2.0, 0.6, 0.8, 1.2)
	for i in 15:
		var de := e.centro() + Vector3(randf_range(-1, 1) * e.raio * 1.3, randf_range(-0.4, 0.45) * e.alto, 0.4); fx.flui(de, func() -> Vector3: return c.livro.centro(), 2, 0.75, "tinta" if i % 3 != 0 else "luz", 0.13, 1.3); await espera(0.085)
	var f := FlyingDrawing.new(pg, 0.42); Game.combate.add_child(f); var alto := e.alto; var de2 := e.centro() + Vector3(0, 0, 0.6); e.morre(); cam.treme(0.4); await f.voa(de2, func() -> Vector3: return c.livro.centro() + Vector3(0, 0.12, 0), 1.0, Vector3(0, 0.9, 0.6), alto / 0.42 * 0.72); f.fim(); c.livro.esvazia(0.0); c.livro.alvo_luz = 2.0; Sound.toca("completo"); fx.clarao(c.livro.centro(), 2.6, 0.5, 1.2, 1.4); Game.ganha_pagina(pg); m.chefe_e = null; await espera(0.5)
	await hud.conquista.pagina(pg, "Imagem capturada"); c.solta_gesto(); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; await falas(p.get("depois", [])); hud.cala()
