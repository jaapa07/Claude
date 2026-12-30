extends HandGame
## Pegar a deixa (capítulo 9): ele dá a deixa, e a tela sempre diz o que apertar, no teclado ou no toque. Ninguém é apressado: quem demora ouve a deixa de novo; quem erra vê a resposta maior.
## passo: {id: quem está no palco, x, z, deixas: [[acao, fala dele, [quem, resposta] ou null]...], fim: falas depois da última (o silêncio), erra: [quem, texto]}

const O_QUE := {"pular": ["Pula!", "Espaço"], "atacar": ["Risca!", "J"], "esquivar": ["Gira!", "Shift"]}

func _nome(q: String) -> String: return O_QUE[q][0] if Game.toque else "%s  %s" % O_QUE[q]

func _cena(p: Dictionary) -> void:
	var c := m.festa.quem(p.id); var o := m.bichos.ponto(p.x, p.z); await comeca(o, c.global_position); var meio := (o + c.global_position) / 2.0; cam.cena(meio + Vector3(0.2, 1.5, 6.4), meio + Vector3(0.2, 1.1, 0), 1.0, 40.0); await espera(0.8)
	var erros := 0; var n := 0
	for d: Array in p.deixas:
		var q: String = d[0]; hud.objetivo("Pegue a deixa"); hud.voz.ja("mascareiro", d[1]); if c is MaskMaker: c.toca("oferece" if n % 2 == 0 else "fala", 0.3)
		await m.get_tree().create_timer(0.9, false).timeout; var t := 0.0; var mostra := 0.0; var fez := ""
		hud.dica(q, {"pular": "Pule!", "atacar": "Risque o ar!", "esquivar": "Dê um giro!"}[q])
		while true:
			await passa(); t += dt(); mostra -= dt(); fez = ""; m.pede_salto = q == "pular" and t > 0.4; m.pede_golpe = q == "atacar" and t > 0.4; m.pede_giro = q == "esquivar" and t > 0.4
			if mostra <= 0.0: mostra = 2.6; hud.palavras.diz(_nome(q), meio + Vector3(0.2, 1.25, 0.4), Color("ffd98a"), 54 if erros < 2 else 70, 2.0)
			for k: String in O_QUE: if Input.is_action_just_pressed(k): fez = k
			if fez == q: break
			if fez != "": erros += 1; mostra = 0.0; Sound.toca("nega", -8.0); if erros == 1 and p.has("erra"): hud.voz.ja(p.erra[0], p.erra[1])
		m.pede_salto = false; m.pede_golpe = false; m.pede_giro = false; hud.tira_dica(); await _responde(q, n); n += 1
		if d.size() > 2 and d[2] != null: hud.voz.ja(d[2][0], d[2][1])
		await m.get_tree().create_timer(1.3, false).timeout
	j.corpo.base("loco", 0.3); await acaba()

## O corpo dele faz a graça, a plateia de máscaras bate as almofadas.
func _responde(q: String, n: int) -> void:
	var o := j.global_position; var tw := j.create_tween()
	match q:
		"pular": tw.tween_property(j, "global_position:y", o.y + 0.9, 0.18).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(j, "global_position:y", o.y, 0.18).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		"atacar": tw.kill(); j.corpo.base("pegar", 0.05); fx.respingo(j.corpo.ponta_da_pena(), Vector3(1, 0.8, 0.3), 5.0, 20, InkFx.AZUL, 0.08, 0.6); Sound.toca("pena", -2.0)
		"esquivar": j.olha_para = null; tw.tween_property(j.corpo, "rotation:y", j.corpo.rotation.y + TAU, 0.34).set_trans(Tween.TRANS_SINE); Sound.toca("vira", -4.0)
	Sound.toca("tambor", -3.0); Sound.toca("nota", -4.0, PaintGap.ESCALA[mini(n + 1, 6)]); fx.clarao(o + Vector3(0, 1.0, 0.3), 1.8, 0.3, 0.8, 1.0); for k in 4: get_palma(k)
	await m.get_tree().create_timer(0.45, false).timeout
func get_palma(k: int) -> void: await m.get_tree().create_timer(0.25 + 0.11 * k, false).timeout; Sound.toca("tampa", -9.0, randf_range(1.2, 1.7))
