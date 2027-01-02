extends StoryScene
## A troca (capítulo 29): {morgana} não vende, troca, e quer uma lembrança de verdade. O jogador escolhe uma das três do diário, olha para ela uma última vez e a entrega com a própria mão: a cor sai por onde o dedo passa.
## passo: {quem, x, pede: falas, olha: {id: falas com a pintura na tela}, vazio: falas, guarda: {id: falas dela}, empresta: falas}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; WitchHat.veste(v); var x: float = p.x; var b := DeepDark.aqui(); b.preso = 0.9; var e := WitchHat.orbe(v)
	v.olha(j.global_position); cam.cena(Vector3(x + 0.9, chao(x) + 1.9, 7.2), Vector3(x + 0.9, chao(x) + 0.92, -0.5), 1.0, 42.0); await falas(p.pede); hud.cala()
	hud.acaba_pressa(); var velha := hud.escolha; var tela := MemoryOffer.new(); hud.area.add_child(tela); tela.margem = velha.margem; hud.escolha = tela; var ids: Array[String] = []; ids.assign(Keepsakes.QUAIS); var id := ""
	Game.muda_tempo(0.06); id = await tela.pergunta(ids, p.get("linha", "")); Game.muda_tempo(1.0); hud.escolha = velha; tela.queue_free()
	Sound.musica("triste", 1.6); var f := Keepsakes.ficha(id); await hud.pincel.cobre(0.35); hud.historia.abre(false); hud.pincel.lava(0.3); await hud.historia.mostra(f.pintura, p.olha[id], {"janela": f.get("janela", [0.0, 0.0, 1.0, 1.0]), "seg": 1.2, "anda": [0.0, 0.0, 0.0]}); hud.historia.cala()
	await _apaga(f); Keepsakes.entrega(id); await espera(0.5); await hud.historia.fecha(0.9); hud.cala()
	await falas(p.vazio); hud.cala()
	if e: Sound.toca("completo", -6.0, 0.8); fx.flui(j.centro(), func() -> Vector3: return e.global_position, 16, 1.0); await espera(1.0); fx.clarao(e.global_position, 2.6, 0.5, 1.2, 1.4); (e.material_override as ShaderMaterial).set_shader_parameter("cor", Color(1.0, 0.72, 0.36))
	await falas([p.guarda]); await falas(p.empresta); hud.cala()
	var o := PastOrb.aqui(); if o: o.bola.global_position = e.global_position if e else v.centro(); o.tem = true; Sound.toca("portal", -8.0, 1.4); if e: e.visible = false
	await espera(0.8); await falas(p.get("fim", [])); hud.cala(); b.preso = -1.0; if e: e.visible = false; Sound.musica("toca", 2.0)

## A mão dele leva a cor embora, devagar. Sem pressa e sem como errar.
func _apaga(f: Dictionary) -> void:
	var h := hud.historia; var fig: TextureRect = h._figs[h._i]; var m0 := fig.material; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/apaga.gdshader"); var d := h.dedo; d.margem = h.margem; d.pede = "entregue a lembrança"; d.som = "escorre"
	mt.set_shader_parameter("mapa", d.tinta); mt.set_shader_parameter("janela", (m0 as ShaderMaterial).get_shader_parameter("janela")); mt.set_shader_parameter("fim", 0.0); fig.material = mt
	d.comeca(["#8fb0d8", "#cedce8", "#5f7fb8"], true, Game.auto and not Game.pedido("toque")); if d.ativo: await d.pronto
	var tw := h._tween(); tw.tween_method(func(u: float) -> void: mt.set_shader_parameter("fim", u), 0.0, 1.0, 1.2); await tw.finished; await espera(0.9); fig.material = m0; (m0 as ShaderMaterial).set_shader_parameter("pinta", 0.0); d.pede = "pinte"; d.som = "completo"
	h.cala(); fig.visible = false; f.size()
