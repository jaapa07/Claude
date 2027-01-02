extends StoryScene
## O Ouro copia (pedido do capítulo 18, depois do fim). Duas coisas o Ouro faz em dobro, puxando a segunda de dentro da primeira (GoldPull). A terceira é uma pessoa: o Sakray diz não, e desenha outra coisa na vela.
## passo: {antes, pe: {pede, puxa, bem}, remo: {pede, puxa, bem}, irma: {pede, risca, nao, desenha, bem}, porto: falas}
func _cena(p: Dictionary) -> void:
	var v: PortPeople = m.pedidos.vivo("port_people"); var o := v.global_position; var gente := m.gente.keys().filter(func(g: String) -> bool: return m.gente[g].visible and absf(m.gente[g].global_position.x - o.x) < 7.0); for g: String in gente: m.gente[g].visible = false
	hud.cala(); Game.combate.gotas.visible = false; await j.vai_para(Vector3(o.x - 3.3, o.y, -0.9), 2.8); j.vira(o); cam.cena(o + Vector3(-0.4, 1.9, 7.4), o + Vector3(-0.4, 1.0, 0), 1.0, 40.0); await falas(p.antes); hud.cala()
	await _dobra(v, "pe", p.pe, v.coisa.pe[0].global_position + Vector3(0.34, 0, 0), Vector3(-1.75, 0.22, 0.3)); v.gente.pe.toca("danca_a", 0.3); await falas(p.pe.bem); hud.cala()
	await _dobra(v, "remo", p.remo, v.coisa.remo[0].global_position + Vector3(1.1, 0, 0), Vector3(0, 1.0, 0)); v.reto = true; v.gente.remo.toca("ri", 0.3); cam.cena(o + Vector3(-1.0, 5.4, 2.6), o + Vector3(0.5, -2.2, -8.0), 1.2, 46.0); await espera(1.4); await falas(p.remo.bem); hud.cala()
	# a irmã: o que ela pede não se copia
	var c := o + Vector3(1.9, 1.15, 0); cam.cena(c + Vector3(-0.5, 0.3, 4.2), c + Vector3(-0.5, 0, 0), 1.0, 38.0); await falas(p.irma.pede); hud.cala(); var foto := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.5, 0.62)); Game.nivel.add_child(foto); foto.global_position = c + Vector3(-0.75, 0.0, 0.5)
	var vulto := free.traco(_retrato(), 0.05, Color("2a1f55")); foto.add_child(vulto); vulto.position.z = 0.01; vulto.scale = Vector3.ONE * 0.20; foto.scale = Vector3.ONE * 0.05; foto.create_tween().tween_property(foto, "scale", Vector3.ONE, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); await espera(0.6); await falas(p.irma.risca); hud.cala()
	j.corpo.base("comandar", 0.25); for i in 8: fx.flui(j.corpo.mao("R"), func() -> Vector3: return foto.global_position, 2, 0.6, "luz", 0.10, 0.8); await espera(0.08)
	Sound.toca("vira", -4.0); j.corpo.base("loco", 0.3); await espera(0.5); await falas(p.irma.nao); hud.cala(); foto.create_tween().tween_property(foto, "scale", Vector3.ONE * 0.02, 0.4); await espera(0.4); foto.queue_free()
	hud.acaba_pressa(); j.corpo.base("pinta_pronto", 0.3); hud.objetivo("Desenhe na vela"); hud.dica("mover", p.irma.desenha); penumbra(0.5); var t := FreeStroke.new(); hud.add_child(t); await t.pronto; hud.tira_dica(); hud.objetivo(""); penumbra(0.0); var des := t.na_folha(); t.queue_free(); Sound.toca("obra"); j.corpo.base("loco", 0.3)
	var l: Array = []; var passo := maxi(1, des.size() / 160)
	for i in des.size(): if des[i] == Vector2.INF or i % passo == 0 or i == des.size() - 1: l.append(null if des[i] == Vector2.INF else [snappedf(des[i].x, 0.01), snappedf(des[i].y, 0.01)])
	Game.dados.marcas.vela = l; await hud.pincel.cobre(0.5); v.porto(l); cam.cena(Vector3(41.0, 3.4, 12.0), Vector3(44.0, 1.7, -4.0), 0.0, 46.0); cam.salta(); await espera(0.3); hud.pincel.lava(0.6); cam.cena(Vector3(42.6, 2.6, 8.4), Vector3(42.4, 1.7, -4.0), 5.0, 44.0); Sound.toca("onda_longe", -4.0); await espera(2.0); await falas(p.irma.bem); await falas(p.porto); hud.cala(); await espera(0.8)
	await hud.pincel.cobre(0.4); for g: String in gente: m.gente[g].visible = true
	Game.combate.gotas.visible = true; cam.volta(0.0); cam.salta(); await espera(0.2); hud.pincel.lava(0.6)

const free := preload("res://scripts/story/free_line.gd")
func _dobra(v: PortPeople, qual: String, q: Dictionary, ate: Vector3, olho: Vector3) -> void:
	var a: Node3D = v.coisa[qual][0]; var b: Node3D = v.coisa[qual][1]; var c := v.to_global(olho); var d := 2.6 if qual == "pe" else 4.0
	cam.cena(c + Vector3(0, 0.35 if qual == "remo" else 0.9, d), c + Vector3(0, 0, 0), 0.9, 38.0); await falas(q.pede); hud.cala(); hud.acaba_pressa(); b.visible = true; j.corpo.base("comandar", 0.25); var g := GoldPull.new(a, b, ate, q.puxa); hud.area.add_child(g); await g.pronto; g.queue_free(); j.corpo.base("loco", 0.3); fx.clarao(b.global_position + Vector3(0, 0.1, 0.2), 1.6, 0.5, 0.8, 1.0); await espera(0.5)
## O retrato do irmão, em três riscos: um chapéu, um queixo e um sorriso.
func _retrato() -> PackedVector2Array:
	var l := PackedVector2Array(); for i in 21: var u := PI * i / 20.0; l.append(Vector2(0.62 * cos(u), 0.15 - 0.75 * sin(u)))
	l.append(Vector2.INF); for q: Vector2 in [Vector2(-1.0, 0.18), Vector2(-0.5, 0.25), Vector2(0, 0.9), Vector2(0.5, 0.25), Vector2(1.0, 0.18)]: l.append(q)
	l.append(Vector2.INF); for i in 9: var u := PI * i / 8.0; l.append(Vector2(0.25 * cos(u), -0.25 - 0.13 * sin(u)))
	return l
