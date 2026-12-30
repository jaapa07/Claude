extends HandGame
## Aula de dança (jogada): o par mostra os passos e ele repete na mesma ordem. É a festa ensinando a copiar, antes de os Imitadores fazerem o contrário.
## passo: {id: quem dança, x, z, voltas: [2, 3, 4], falas: {"1": [quem, texto]}, erra: [[quem, texto]], fim: [quem, texto]}

const PASSOS := {"pular": "Pula!", "atacar": "Risca!", "esquivar": "Gira!"}
const TEMPO := 0.62
var _r := RandomNumberGenerator.new()

func _cena(p: Dictionary) -> void:
	var c := m.festa.quem(p.id) as FestivalBody; var o := m.bichos.ponto(p.x, p.z); await comeca(o, c.global_position); var meio := (o + c.global_position) / 2.0; cam.cena(meio + Vector3(0, 1.35, 5.6), meio + Vector3(0, 0.95, 0), 0.9, 38.0); c.create_tween().tween_property(c, "rotation:y", 0.0, 0.4); _r.seed = 11; var erros := 0
	for v: int in p.voltas:
		var l: Array = []
		while l.size() < v:
			var q: String = PASSOS.keys()[_r.randi() % 3]
			if l.is_empty() or l[-1] != q: l.append(q)
		var certo := false
		while not certo:
			hud.objetivo("Olhe os passos"); await _pausa(0.5 if erros == 0 else 0.8)
			for q: String in l: _mostra(c, q, Color("ffd98a")); DrumBeat.bate(1.0); Sound.toca("tambor", -4.0); await _pausa(TEMPO if erros < 2 else TEMPO * 1.4)
			c.toca("parado"); hud.objetivo("Agora você, na mesma ordem" if Game.toque else "Sua vez, na mesma ordem:  Espaço pula,  J risca,  Shift gira"); certo = true
			for i in l.size():
				var fez := ""; var t := 0.0; var sopra := 0.1 if erros > 1 else 2.5
				while fez == "":                                         # sem pressa: quem demora recebe a resposta, não um erro
					await passa(); t += dt(); if t > 0.3: _pede(l[i])
					if t >= sopra: sopra = t + 3.0; hud.palavras.diz(_nome(l[i]), j.global_position + Vector3(0, 2.15, 0.2), Color("ffd98a"), 50, 1.8)
					for q: String in PASSOS: if Input.is_action_just_pressed(q): fez = q
				_pede(""); if fez != l[i]: certo = false; break
				_dele(fez, i); DrumBeat.bate(1.0); Sound.toca("tambor", -2.0); Sound.toca("nota", -4.0, PaintGap.ESCALA[mini(i + 1, 6)]); await _pausa(0.34)
			if not certo: Sound.toca("nega", -5.0); var e: Array = p.erra[erros % (p.erra as Array).size()]; hud.voz.ja(e[0], e[1]); erros += 1; await _pausa(0.8)
		var k := str((p.voltas as Array).find(v) + 1); if p.get("falas", {}).has(k): hud.voz.ja(p.falas[k][0], p.falas[k][1])
		fx.clarao(meio + Vector3(0, 1.0, 0.3), 2.2, 0.4, 0.8, 1.0); await _pausa(0.7)
	c.toca("danca_a"); Sound.toca("premio"); hud.voz.ja(p.fim[0], p.fim[1]); j.corpo.base("loco", 0.3); await acaba()

## No computador, cada passo é uma tecla: elas ficam escritas na vez dele.
const TECLAS := {"pular": "Espaço", "atacar": "J", "esquivar": "Shift"}
func _nome(q: String) -> String: return PASSOS[q] if Game.toque else "%s  %s" % [PASSOS[q], TECLAS[q]]

func _pausa(s: float) -> void: await m.get_tree().create_timer(s, false).timeout
func _pede(q: String) -> void: m.pede_salto = q == "pular"; m.pede_golpe = q == "atacar"; m.pede_giro = q == "esquivar"

func _mostra(c: FestivalBody, q: String, cor: Color) -> void:
	hud.palavras.diz(_nome(q), c.global_position + Vector3(0, 2.15, 0.2), cor, 56, TEMPO); var y := c.rotation.y; var tw := c.create_tween()
	match q:
		"pular": var y0 := c.position.y; tw.tween_property(c, "position:y", y0 + 0.55, 0.18).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(c, "position:y", y0, 0.18).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		"atacar": tw.kill(); c.toca("golpe_1", 0.05, 1.4)
		"esquivar": c.toca("danca_b", 0.05); tw.tween_property(c, "rotation:y", y + TAU, 0.42).set_trans(Tween.TRANS_SINE)

## Os mesmos passos no corpo dele.
func _dele(q: String, i: int) -> void:
	hud.palavras.diz(PASSOS[q], j.global_position + Vector3(0, 2.15, 0.2), Color("8fe6ff"), 56, 0.5); var tw := j.create_tween(); var o := j.global_position
	match q:
		"pular": tw.tween_property(j, "global_position:y", o.y + 0.7, 0.16).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(j, "global_position:y", o.y, 0.16).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		"atacar": tw.kill(); j.corpo.base("pegar", 0.05); fx.respingo(j.corpo.ponta_da_pena(), Vector3(1, 0.6, 0.3), 4.6, 16, InkFx.AZUL, 0.08, 0.5); Sound.toca("pena", -3.0)
		"esquivar": j.olha_para = null; tw.tween_property(j.corpo, "rotation:y", j.corpo.rotation.y + TAU, 0.32).set_trans(Tween.TRANS_SINE); Sound.toca("vira", -5.0)
	fx.clarao(o + Vector3(0, 0.9, 0.3), 1.2 + 0.1 * i, 0.25, 0.7, 1.0)
