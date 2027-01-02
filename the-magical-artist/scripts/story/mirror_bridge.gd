extends StoryScene
## A ponte que só existe no espelho (capítulo 25): ele a desenha no vidro, com a mão trocada, e ela passa para cá. passo: {id, vidro: x do vão onde se risca, antes, depois: falas}
func _cena(p: Dictionary) -> void:
	var g: PaintGap = Game.nivel.lacunas[p.id]; var e := Mirror.daqui(); if g.feita: e.reflete(g); return
	var s := WorldKit.peca("ponte"); s.set_surface_override_material(0, WorldKit.nevado("ponte")); Game.nivel.add_child(s); s.position = g.position; s.scale = Vector3.ONE * g.esc; s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; e.reflete(s, "so_la"); g._mi.visible = false; var x: float = p.vidro; m.alvo_x = x - 1.6
	while absf(j.global_position.x - m.alvo_x) > 1.2 or not j.livre() or not j.is_on_floor(): await m.get_tree().physics_frame
	m.alvo_x = INF; m.entra_cena(); hud.cala(); var y := chao(x); var k := 0
	for v: Villager in _perto(): v.segue(0.0); var gx: float = x - 2.9 - 1.0 * k; v.poe(Vector3(gx, y, [-0.7, -0.3, -0.9, -0.5][k % 4]), 1.0); k += 1
	cam.cena(Vector3(x + 0.2, y + 2.5, 8.2), Vector3(x + 0.4, y + 0.85, -2.4), 1.0, 46.0); await falas(p.get("antes", [])); hud.cala(); g._mi.visible = true
	await MirrorStroke.risca(m, x, 1.0, [[-1.15, -0.55], [-0.75, 0.05], [0.0, 0.34], [0.75, 0.05], [1.15, -0.55]], func(u: float) -> void: g._frente = Vector2(u, u) * 1.1; g._poe("feito", g._frente), 1.35)
	e.larga(s); s.queue_free(); g._festa(); g._firma(); e.reflete(g); if g.id not in Game.dados.lacunas: Game.dados.lacunas.append(g.id)
	m.rito.guarda(); cam.cena(Vector3(x + 2.0, y + 2.6, 9.6), Vector3(x + 2.2, y + 0.9, -1.2), 1.1, 44.0); await espera(1.1); await falas(p.get("depois", [])); hud.cala(); k = 0; for v: Villager in _perto(): v.segue(1.4 + 1.05 * k); k += 1
	await m.sai_cena(0.8)

func _perto() -> Array: return m.gente.values().filter(func(v: Villager) -> bool: return absf(v.global_position.x - j.global_position.x) < 30.0)
