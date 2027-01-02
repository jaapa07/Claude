extends StoryScene
## O ferrão sai da areia e acerta o livro. O veneno borra as páginas: dali em diante a mão vem embaralhada. Com `limpa`, o contrário: a tinta volta para o lugar.
## passo: {falas, limpa: true}
func _cena(p: Dictionary) -> void:
	var c := j.corpo; var o := j.global_position
	if p.get("limpa", false):
		c.alvo_livro = 1.0; c.livro.alvo_luz = 2.0; j.vira(o + Vector3(1, 0, 1)); cam.cena(o + Vector3(0.3, 1.5, 3.6), o + Vector3(0, 1.2, 0), 1.0, 36.0); await espera(0.9)
		for k in 14: fx.flui(c.livro.centro(), func() -> Vector3: return o + Vector3(randf_range(-2, 2), 3.2, 0.3), 1, 0.7, "sombra", 0.1, 1.2); await espera(0.05)
		Game.invocacoes.embaralha(false); Game.dados.limpas = []; Sound.toca("completo"); fx.clarao(c.livro.centro(), 2.8, 0.6, 1.2, 1.4); await falas(p.falas); hud.cala(); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; return
	var g := o + Vector3(1.8, 0, 0.1); g.y = chao(g.x); j.vira(g); c.alvo_livro = 1.0; cam.cena(o + Vector3(1.6, 1.6, 7.6), o + Vector3(1.7, 1.25, 0), 0.7, 40.0); Sound.musica("", 0.5); Sound.toca("rosna", -2.0, 0.6)
	for k in 10: cam.treme(0.12 + 0.03 * k); fx.respingo(g + Vector3(randf_range(-0.6, 0.6), 0, 0.2), Vector3.UP, 3.0, 5, [Color("c99a5e"), Color("f0d6a4")], 0.12, 0.6, 0.4); await espera(0.09)
	var e := (load("res://assets/creatures/escorpiao.glb") as PackedScene).instantiate(); Game.nivel.add_child(e); _tinge(e); var q := Vector3(g.x + 1.7, chao(g.x + 1.7) - 0.55, -0.5); e.global_position = q; e.rotation.y = deg_to_rad(-74.0); var ap: AnimationPlayer = e.find_children("*", "AnimationPlayer", true, false)[0]
	Sound.toca("pancada"); cam.treme(1.0); fx.respingo(g, Vector3.UP, 7.0, 24, [Color("c99a5e"), Color("f0d6a4"), Color("3a2470")], 0.2, 0.9); ap.play("ferrao"); ap.seek(0.42, true); await espera(0.56); Sound.toca("ferrao", 2.0); Game.congela(0.12, 0.1); fx.clarao(c.livro.centro(), 3.0, 0.3, 1.5, 1.6); fx.respingo(c.livro.centro(), Vector3(-1, 1, 0.5), 5.0, 24, [Color("1a0a4a"), Color("8a5cff")], 0.15, 0.9); cam.treme(0.8); c.base("dano", 0.05); c.rosto("grito")
	Game.dados.limpas = []; Game.invocacoes.embaralha(true); await espera(0.7); ap.play("enterra", 0.2); Sound.toca("areia"); var tw := e.create_tween(); tw.tween_property(e, "global_position:y", q.y - 3.4, 1.2); await espera(1.3); e.queue_free(); c.base("loco", 0.3); c.rosto("normal"); await falas(p.falas); hud.cala(); c.alvo_livro = 0.0

static func _tinge(o: Node) -> void:
	for m in InkMaterials.malhas(o):
		var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/escorpiao_cor.png")); var k := ShaderMaterial.new(); k.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = k; m.material_override = mt; m.extra_cull_margin = 4.0; var c: Dictionary = BigBoss.fichas().escorpiao.cores
		for n: String in c: InkMaterials.ajusta(mt, n, Color(c[n]))
		InkMaterials.ajusta(mt, "some", 0.0); InkMaterials.ajusta(mt, "alto", 2.95); InkMaterials.ajusta(mt, "pivo", Vector3(0, -50, 0))
