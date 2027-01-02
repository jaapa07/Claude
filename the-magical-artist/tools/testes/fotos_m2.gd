extends "res://tools/testes/diversao.gd"
## Fotografa a gente e os chefes do mundo 2 dentro do deserto. Precisa de tela (xvfb-run).
## --robo --capitulo=10 --missao=1 --fotos=pasta --pontos=kellan/parado/0.5/20,copiador/ergue/1.2 [--alto=2.6] --criterios=res://tools/testes/fotos_m2.gd     (modelo/movimento/segundo/giro/estado: 0 em cacos, 2 inteiro/cara: ri+fala_a)
const CORPO := {"borda": Color("6a2ad8"), "veio": Color("9a5cff"), "plano": Color("2a1470"), "cor": Color("1c0e4a")}
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = false; await _seg(1.5); var j := Game.jogador; Game.missoes.alvo_x = 9999.0; var x := float(Game.valor("x")) if Game.pedido("x") else 26.0; var c := Vector3(x, Game.nivel.altura(x), 0.2); var alto := float(Game.valor("alto")) if Game.pedido("alto") else 2.6
	j.aparece(c + Vector3(-1.5, 0.05, -0.3), 1.0); await _seg(0.5); Game.hud.visible = false; Engine.time_scale = 0.05
	for q: String in Game.valor("pontos").split(","):
		var p := q.split("/"); var n: Node3D; var ap: AnimationPlayer
		if p[0] == "sakray":                                                                     # o herói num movimento de data/sakray_gestos.json
			var h: Variant = j.corpo; j.set_physics_process(false); j.set_process(false); j.global_position = c; h.base(p[1], 0.0, 0.0, float(p[2])); h.rotation.y = 0.0; h.set_process(true); Game.cam.cena(c + Vector3(0, 1.2, 3.4), c + Vector3(0, 0.9, 0), 0.0, 40.0); RenderingServer.render_loop_enabled = true; j.rotation.y = deg_to_rad(float(p[3]) if p.size() > 3 else 70.0); for i in 12: await _quadro()
			await _foto("sakray_%s_%s" % [p[1], p[2]]); continue
		if p[0] in ["trinca", "racha", "rei"]:                                                   # capítulo 18: a máscara rachando no rosto dele; p[1] é o segundo
			Cast.ficha("kellan").modelo = "kellan"; var v := Villager.new("kellan"); add_child(v); v.poe_estado(2); v.set_process(false); v.ap.play("parado", 0.0); v.ap.pause(); v.global_position = c; v.rotation.y = 0.25; var no := BoneAttachment3D.new(); v.skel.add_child(no); no.bone_name = "head"; (v.modelo.find_child("mascara", true, false) as Node3D).visible = false
			for a: String in (["kellan_racha"] if p[0] != "rei" else ["kellan_racha", "kellan_chifres"]):
				var o: Node3D = (load("res://assets/characters/moradores/%s.glb" % a) as PackedScene).instantiate(); no.add_child(o)
				for m in InkMaterials.malhas(o): m.material_override = InkMaterials.toon(load("res://assets/characters/moradores/%s_cor.png" % a), 1.2)
				var l := o.find_children("*", "AnimationPlayer", true, false); if not l.is_empty(): l[0].play("trinca" if p[0] == "trinca" else "racha", 0.0); l[0].seek(float(p[1]), true); l[0].pause()
			if p[0] == "rei": for mt in v.mats: InkMaterials.ajusta(mt, "tex", load("res://assets/characters/moradores/kellan_branco_cor.png"))
			Game.cam.cena(c + Vector3(0, 1.62, 1.1), c + Vector3(0, 1.60, 0), 0.0, 40.0); RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
			await _foto("%s_%s" % [p[0], p[1]]); v.queue_free(); await _quadro(); continue
		if p[0] == "escultor": n = SculptorBoss.atriz(self, c, 1.0, p[1]); ap = n.ap; n.set_physics_process(false); n.set_process(false); n.param("po", 1.0 if p.size() > 5 and p[5] == "po" else 0.0); n.param("energia", 3.2 if p.size() > 5 and p[5] == "av" else 1.0)      # como ele aparece no jogo; com sexto campo, de perto; "av" só mostra o brilho do aviso; "po" põe o pó de gelo no rosto
		elif ResourceLoader.exists("res://assets/characters/moradores/%s.glb" % p[0]): Cast.ficha(p[0]).modelo = p[0]; n = Villager.new(p[0]); add_child(n); n.poe_estado(int(p[4]) if p.size() > 4 else 2); ap = n.ap; n.set_process(false)
		else:
			var base := "res://assets/creatures/" + p[0]; n = (load(base + ".glb") as PackedScene).instantiate(); add_child(n); ap = n.find_children("*", "AnimationPlayer", true, false)[0]
			for m in InkMaterials.malhas(n):
				if m.name == "casca": m.material_override = load("res://scripts/enemy_ai/icicle_enemy.gd").gelo(); m.visible = p[1] not in ["nu", "quebra", "morre"]; continue      # a casca do Sincelo
				var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load(base + "_cor.png")); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o; m.material_override = mt; m.extra_cull_margin = 3.0; for k: String in CORPO: InkMaterials.ajusta(mt, k, CORPO[k])
				InkMaterials.ajusta(mt, "alto", m.get_aabb().size.y)
		n.global_position = c; n.rotation.y = deg_to_rad(float(p[3]) if p.size() > 3 else 25.0); if not ap.has_animation(p[1]): print("sem movimento ", q, " ", ap.get_animation_list()); n.free(); continue
		ap.play(p[1], 0.0); ap.seek(float(p[2]), true); ap.pause(); Game.cam.cena(c + Vector3(0, alto * 0.5, alto * 1.5), c + Vector3(0, alto * 0.46, 0), 0.0, 40.0)
		if p.size() > 5 and p[5] != "av" and n is SculptorBoss: var rc: Vector3 = n.osso("head") + Vector3(0, 0.15, 0); Game.cam.cena(rc + Vector3(0, 0.02, 0.95), rc, 0.0, 40.0)
		if p.size() > 5 and n is Villager: n._poe_cara(p[5].get_slice("+", 0), p[5].get_slice("+", 1) if "+" in p[5] else ""); var ro: Vector3 = (n.skel.global_transform * n.skel.get_bone_global_pose(n.skel.find_bone("head"))).origin + Vector3(0, 0.12, 0); Game.cam.cena(ro + Vector3(0, 0.02, 0.62), ro, 0.0, 40.0)      # de perto, com a cara pedida: pisca, ri, fala_a, fala_b, triste
		RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
		var r := RenderingServer; print("ok %s: %d chamadas, %d triângulos" % [q, r.get_rendering_info(r.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), r.get_rendering_info(r.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)]); await _foto("%s_%s_%s" % [p[0], p[1], p[2]]); n.queue_free(); await _quadro()
	get_tree().quit()
