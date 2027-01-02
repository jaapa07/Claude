extends HandGame
## A dança do porto (capítulo 17): {dylan} ensina três passos de quem vive de rede. Duas rodadas ele mostra e o jogador repete; na última o jogador inventa, e a festa inteira vai atrás, como onda. No fim a dança é dele, para usar quando quiser (scripts/player/port_step.gd).
## passo: {x, mestre, muda, antes, mostra: [[passos]...], certo: [[quem, texto]...], errou: [quem, texto], livre: n, solta: [quem, texto], fim: falas}
const BOTAO := {"puxa": "esquerda", "joga": "direita", "pula": "pular"}
var _solto := true

func _cena(p: Dictionary) -> void:
	m.entra_cena(); await m._muda(p.muda); var o := Vector3(p.x, chao(p.x), 0.5); var quadro_ := func(s: float) -> void: cam.cena(o + Vector3(0.6, 1.9, 8.4), o + Vector3(0.6, 1.05, -0.8), s, 42.0)
	quadro_.call(0.9); await falas(p.antes); hud.cala(); await m.sai_cena(0.4); await comeca(o, o + Vector3(0, 0, 5)); quadro_.call(0.6); var v: Villager = m.gente[p.mestre]; var roda: Array = m.gente.values().filter(func(q: Villager) -> bool: return q != v and q.papel != "kellan"); var n := 0
	while n < (p.mostra as Array).size():
		var l: Array = p.mostra[n]; hud.objetivo("Olhe os passos"); hud.tira_dica(); await _seg(0.5)
		for q: String in l: PortSteps.amigo(v, q); _diz(q, v.global_position, Color("ffd98a")); _bate(); await _seg(0.66)
		hud.objetivo("Agora você"); hud.dica("mover", "Esquerda puxa, direita joga, pulo pula"); var ok := true
		for i in l.size():
			var q := await _um(l[i]); PortSteps.heroi(q); _diz(q, j.global_position, Color("8fe6ff")); _bate(i); if q != l[i]: ok = false; break
			await _seg(0.34)
		if not ok: Sound.toca("nega", -6.0); hud.voz.ja(p.errou[0], p.errou[1]); await _seg(1.2); continue
		fx.clarao(o + Vector3(0, 1.2, 0.3), 2.6, 0.4, 0.9, 1.1); hud.voz.ja(p.certo[n][0], p.certo[n][1]); await PortSteps.onda(l[-1], roda, o.x); await _seg(0.9); n += 1
	hud.voz.ja(p.solta[0], p.solta[1]); hud.objetivo("Invente: a festa vai atrás"); roda.append(v); var g: BigBoss = load("res://scripts/story/standing_shelves.gd").acha(m)
	for i in int(p.livre):
		var q := await _um(["puxa", "joga", "pula"][(i * 2 + int(i / 3.0)) % 3]); PortSteps.heroi(q); _diz(q, j.global_position, Color("8fe6ff")); _bate(i % 7); PortSteps.onda(q, roda, o.x); if i % 4 == 3: g.toca("palma", 0.15, 1.1); cam.treme(0.25); Sound.toca("tambor", 1.0, 0.7)
		await _seg(0.4)
	hud.tira_dica(); hud.objetivo(""); Sound.toca("premio"); for k in 20: fx.respingo(o + Vector3(randf_range(-5, 6), randf_range(1.0, 3.4), -0.6), Vector3.UP, 2.4, 3, [Color("ffd873"), Color("7fc4ff"), Color("ff8a6a")], 0.12, 1.1, 0.4); await _seg(0.04)
	j.corpo.base("loco", 0.3); g.toca("parado", 0.4); await acaba(); Game.dados.danca = true; m.entra_cena(); quadro_.call(0.6); await falas(p.fim); hud.cala(); Game.aviso.emit("Dança do porto: toque nele para dançar" if Game.toque else "Dança do porto: aperte B para dançar")

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.5 if Game.auto else 1.0), false).timeout
func _diz(q: String, o: Vector3, cor: Color) -> void: hud.palavras.diz(PortSteps.NOMES[q], o + Vector3(0, 2.1, 0.2), cor, 50, 0.6)
func _bate(i := 0) -> void: Sound.toca("tambor", -3.0); Sound.toca("nota", -6.0, PaintGap.ESCALA[mini(i + 1, 6)])
## Espera um passo dele. Quem demora recebe o nome do passo; `certa` é o que o robô faz.
func _um(certa: String) -> String:
	var t := 0.0; var sopra := 2.6; var robo: bool = Game.auto or Game.pedido("robo")
	while true:
		await passa(); t += dt(); if robo and t > 0.25: m.pede = ""; _solto = true; return certa
		if t > sopra: sopra += 3.0; _diz(certa, j.global_position, Color("ffd98a"))
		if Input.is_action_just_pressed("pular"): return "pula"
		var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
		elif absf(dx) > 0.5 and _solto: _solto = false; return "puxa" if dx < 0.0 else "joga"
	return certa
