extends StoryScene
## A estreia do Monge de Gelo no portão (capítulo 21, jogada): nada do que o Sakray tem entra nele. Depois de alguns golpes perdidos, as mãos do {bjorn} resolvem.
## passo: {x, arena, de: de onde o {bjorn} vem, quem, bate: golpes que ricocheteiam até ele chegar, ve: falas da chegada, falas: ditas enquanto não entra, chega: falas, depois: falas}
func _cena(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); m._arena(a, 11.8); Sound.musica("cerco", 0.8); var e: InkEnemy = Game.combate.cria("monge", Vector3(p.x, chao(p.x), 0.0), {"arena": a}); e.set("estreia", true); var t := 0.0; var ditas := 0; var l: Array = p.falas; var piso := e.vida_max * 0.35
	while t < float(p.get("dura", 26.0)) and e.vivo():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if Game.cena: continue
		t += m.get_physics_process_delta_time(); var gasto := (e.vida_max - e.vida) / (e.vida_max - piso); if ditas < l.size() and (t > 4.0 + 6.5 * ditas): ditas += 1; hud.voz.ja(l[ditas - 1][0], l[ditas - 1][1])
		if j.estado == PlayerController.VENCIDO: j.levanta(); break
		if t > 9.0 and gasto > 0.55 or e.get("inteira") == false: break
	m.entra_cena(); hud.cala(); j.cura(60.0)
	if e.vivo(): e.espera_cena = true; e.faz("espera")
	await hud.pincel.cobre(0.4); Game.invocacoes.limpa(); var ex: float = p.get("palco", a.x + 9.0)
	if not is_instance_valid(e) or not e.vivo():                                          # o jogador forte já o venceu: a cena precisa de um de pé
		Game.combate.limpa(); e = Game.combate.cria("monge", Vector3(ex, chao(ex), 0.0), {"arena": a}); e.espera_cena = true; e.faz("espera")
	e.global_position = Vector3(ex, chao(ex), 0.0); e.lado = 1.0; e.set("inteira", true); e.call("_mostra", 1.0); j.aparece(Vector3(ex - 2.5, chao(ex - 2.5) + 0.05, 0.4), 1.0)
	for k in 3: var g: Villager = m.gente[["dylan", "sigrid", "mapeiro"][k]]; g.segue(0.0); g.poe(Vector3(ex - 4.0 - 1.1 * k, chao(ex - 4.0), -0.9 - 0.4 * (k % 2)), 1.0)
	var v: Villager = m._poe_gente({"quem": p.quem, "x": p.de, "z": -0.9, "lado": -1.0}); v.visible = true; var de := minf(float(p.de), ex + 7.5); v.poe(Vector3(de, chao(de), -0.5), -1.0); load("res://scripts/story/hands_say.gd").anda(v); Sound.musica("", 1.2); cam.cena(e.global_position + Vector3(1.0, 1.9, 9.0), e.global_position + Vector3(0.9, 0.75, 0), 0.1, 44.0); await hud.pincel.lava(0.5); Sound.toca("passo_golem", -10.0, 1.4); v.vai(e.global_position.x + 2.1); await falas(p.ve); var q := 0.0
	while absf(v.global_position.x - e.global_position.x) > 2.3 and q < 4.0: await m.get_tree().process_frame; q += m.get_process_delta_time()
	v._para(); v.olha(e.global_position); hud.cala(); load("res://scripts/story/hands_say.gd").faz(v, "segura"); var c := v.centro(); Sound.toca("puxa_ar", -2.0, 0.6); fx.onda(v.global_position + Vector3(0, 0.05, 0), 1.6, Color("ffc46a"), 0.9, 0.14); cam.cena(c + Vector3(-0.8, 0.5, 5.2), c + Vector3(-0.8, 0.05, 0), 0.8, 42.0); await espera(1.0)
	load("res://scripts/story/hands_say.gd").faz(v, "solta"); var o := e.centro(); Sound.toca("pesado", 1.0, 0.9); Game.congela(0.12); cam.treme(0.9); fx.clarao(o + Vector3(0.5, 0, 0.6), 5.0, 0.35, 1.4, 1.6); fx.onda(Vector3(o.x, chao(o.x) + 0.05, o.z), 4.2, Color("ffc46a"), 0.6, 0.24); for k in 5: fx.respingo(o + Vector3(0, -0.8 + 0.4 * k, 0.4), Vector3(-1, 0.3, 0.3), 7.0, 13, IceWall.IcicleGelo, 0.22, 0.9)
	e.set("estreia", false); e.com_que = "palma"; e.vida = 1.0; e.recebe(99.0, Vector3(-1, 0, 0), 4.0); await espera(1.5); m._fim_arena({"depois": "triste"}); await espera(0.2); await j.vai_para(Vector3(v.global_position.x - 2.6, 0, 0.1), 3.0); j.vira(v.global_position); var w := v.global_position; cam.cena(w + Vector3(-1.0, 1.6, 5.8), w + Vector3(-0.8, 0.65, 0), 0.8, 42.0); await falas(p.get("chega", [])); hud.cala(); v._olha = null; Game.combate.limpa()
