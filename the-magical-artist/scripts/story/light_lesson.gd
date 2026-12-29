extends StoryScene
## O guardião manda abrir o livro direito: dele sai o Portal das Luzes.

func _cena(p: Dictionary) -> void:
	hud.cala(); var c := j.corpo; var x := j.global_position.x; j.lado = 1.0; j.olha_para = deg_to_rad(24.0); cam.cena(Vector3(x + 0.7, j.global_position.y + 1.5, 6.6), Vector3(x + 0.2, j.global_position.y + 1.75, 0), 1.4, 38.0); c.alvo_livro = 1.0; c.livro.folheia("lanca", 7, 1.6); c.livro.alvo_luz = 1.0; c.gesto("invocar", 0.2, 0.6); Sound.toca("livro"); await espera(0.8); anima(penumbra, 0.0, 1.0, 0.8); c.livro.alvo_luz = 2.0; Sound.toca("portal"); cam.treme(0.35); var ps: Array[LightPortal] = []
	for i in 7:
		var a := lerpf(-1.25, 1.25, i / 6.0); var lp := LightPortal.new(0.42 + 0.06 * (3 - absi(i - 3))); Game.combate.add_child(lp); lp.global_position = j.global_position + Vector3(sin(a) * 2.5, 1.35 + cos(a) * 1.75, -0.9); lp.aponta(Vector3(0.25, 0.0, 1.0)); lp.abre(0.4); ps.append(lp); await espera(0.13)
	for lp in ps: lp.pulsa(1.0)
	fx.clarao(c.livro.centro() + Vector3(0, 0.5, 0.3), 4.2, 0.6, 0.9, 1.3); await espera(1.1); Game.dados.especial = true; j.brilho = 100.0; await hud.conquista.artefato("Portal das Luzes", p.texto, UiKit.icone("sol"), Color("3a78ff"), "Golpe especial")
	for lp in ps: lp.fecha(0.35)
	anima(penumbra, 1.0, 0.0, 0.7); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; c.solta_gesto(); j.olha_para = null; Game.mudou.emit(); await falas(p.get("depois", [])); hud.cala()
