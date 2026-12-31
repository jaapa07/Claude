extends HandGame
## Posar para o amigo (capítulo 11): ele pede um gesto, a tela diz o botão, e o desenho dele ganha mais um pedaço. Sem pressa e sem castigo.
## passo: {quem, x, z, poses: [[acao, fala]...], feito: [[quem, texto]...], fim: falas}
const FAZ := {"atacar": "Golpeie o ar", "pular": "Pule", "defender": "Defenda-se", "esquivar": "Dê um giro"}
var folha: MeshInstance3D

func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var o := Vector3(p.x, chao(p.x), p.z); await comeca(o, v.global_position); var meio := (o + v.global_position) * 0.5; cam.cena(meio + Vector3(0, 1.6, 6.0), meio + Vector3(0, 1.1, 0), 0.9, 40.0); v.gesto("le", 90.0); v.olha(o)
	folha = quadro(UiKit.tx("papel_nota.webp"), Vector2(0.95, 1.25)); Game.nivel.add_child(folha); folha.global_position = v.global_position + Vector3(0.9 * signf(o.x - v.global_position.x), 1.75, 0.2); folha.scale = Vector3.ONE * 0.05; folha.create_tween().tween_property(folha, "scale", Vector3.ONE, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); var des := _sakray(); var n := 0; var erros := 0
	for q: Array in p.poses:
		hud.voz.ja(p.quem, q[1]); hud.dica(q[0], FAZ[q[0]]); hud.objetivo("%s para {%s}" % [FAZ[q[0]], p.quem]); await m.get_tree().create_timer(0.7, false).timeout
		while true:
			await passa(); m.pede = q[0]; if Input.is_action_just_pressed(q[0]): break
			for k: String in FAZ: if k != q[0] and Input.is_action_just_pressed(k): erros += 1; Sound.toca("nega", -10.0)
		m.pede = ""; hud.tira_dica(); await _pose(q[0]); n += 1; des.create_tween().tween_property(des, "material_override:albedo_color:a", 1.0 - (1.0 - float(n) / p.poses.size()), 0.8); Sound.toca("pena", -2.0, 0.9 + 0.06 * n); fx.respingo(folha.global_position + Vector3(0, 0, 0.1), Vector3(0, 0.5, 1), 1.8, 10, InkFx.AZUL, 0.05, 0.6)
		if n <= p.feito.size(): hud.voz.ja(p.feito[n - 1][0], p.feito[n - 1][1])
		await m.get_tree().create_timer(1.6, false).timeout
	v.gesto("parado"); v._olha = null; cam.cena(folha.global_position + Vector3(0.1, 0.0, 3.2), folha.global_position, 1.0, 34.0); await m.get_tree().create_timer(1.0, false).timeout; await acaba(); m.entra_cena(); await falas(p.get("fim", [])); hud.cala()
	var tw := folha.create_tween().set_parallel(); tw.tween_property(folha, "global_position", v.centro(), 0.6).set_trans(Tween.TRANS_SINE); tw.tween_property(folha, "scale", Vector3.ONE * 0.05, 0.6); tw.chain().tween_callback(folha.queue_free); Sound.toca("livro", -4.0); await espera(0.6)

func _sakray() -> MeshInstance3D: var d := quadro(UiKit.tx("retratos/heroi.webp"), Vector2(0.78, 0.78)); (d.material_override as StandardMaterial3D).albedo_color = Color(0.62, 0.68, 0.95); visto(d, 0.0); folha.add_child(d); d.position = Vector3(0, 0.05, 0.02); return d

func _pose(q: String) -> void:
	var o := j.global_position; var tw := j.create_tween()
	match q:
		"pular": j.corpo.base("pular", 0.05); Sound.toca("pulo"); tw.tween_property(j, "global_position:y", o.y + 1.0, 0.24).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(j, "global_position:y", o.y, 0.24).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		"atacar": tw.kill(); j.corpo.base("ataque_1", 0.05); fx.respingo(j.corpo.ponta_da_pena(), Vector3(-1, 0.8, 0.3), 5.0, 20, InkFx.AZUL, 0.08, 0.6); Sound.toca("pincelada")
		"defender": tw.kill(); j.corpo.base("escudo", 0.08); fx.onda(o + Vector3(0, 0.9, 0.3), 1.4, Color("4a90ff"), 0.6); Sound.toca("bloqueio", -6.0)
		"esquivar": j.olha_para = null; tw.tween_property(j.corpo, "rotation:y", j.corpo.rotation.y + TAU, 0.4).set_trans(Tween.TRANS_SINE); Sound.toca("esquiva", -4.0)
	await m.get_tree().create_timer(0.8, false).timeout; j.corpo.base("loco", 0.3)
