extends HandGame
## Responder igual: a porta bate num ritmo, ele repete. Só existem dois tempos, curto e comprido, e ninguém tem pressa para começar.
## No segundo erro a Tinta conta o ritmo e a hora de bater acende; no quarto a porta aceita o que vier.
## passo: {x, z, alvo: [x, y, z], rodadas: ["cc", "ccl"...] (c = curto, l = comprido: a espera antes da batida seguinte), dica, certo: [[quem, texto]...], sussurro: [quem, texto], errou: [[quem, texto]...]}

const CURTO := 0.42
const COMPRIDO := 1.10
func _cena(p: Dictionary) -> void:
	var a: Array = p.alvo; var c := m.bichos.ponto(a[0], a[2]) + Vector3(0, a[1], 0); await comeca(m.bichos.ponto(p.x, p.z), c); var l := signf(c.x - j.global_position.x); if l == 0.0: l = 1.0
	cam.cena(c + Vector3(-l * 2.0, 0.4, 6.2), c + Vector3(-l * 0.7, -0.25, 0), 1.0, 40.0); await espera(0.7); var meio := Game.mao(1.06, 0.98, 0.86)      # daqui para cima a espera conta como comprida
	for r in (p.rodadas as Array).size():
		var alvo: String = p.rodadas[r]; var erros := 0; var fez := false
		while not fez:
			hud.tira_dica(); await espera(0.35); await _bate(c, alvo, false); hud.dica("atacar", p.dica); var ouviu := ""; var parado := 0.0; var n := 0
			while n <= alvo.length():
				await passa(); parado += dt(); var pede: float = 0.45 if n == 0 else (CURTO if alvo[n - 1] == "c" else COMPRIDO + 0.12); m.pede_golpe = parado > pede - 0.05
				if erros >= 2 and n > 0 and absf(parado - pede) < dt(): fx.onda(c + Vector3(0, 0, 0.5), 0.9, Color("fff6c8"), 0.35, 0.08)                # a hora acende
				if n > 0 and parado > 4.0: break                                                     # largou no meio: a porta repete, sem contar erro
				if not (apertou() and parado > 0.14 or Game.auto and parado > pede): continue
				if n > 0: ouviu += "l" if parado > meio * 0.76 else "c"
				m.pede_golpe = false; parado = 0.0; n += 1; _toque(c, "aldrava", 1.0 + 0.04 * n, Color("7fb4ff")); j.corpo.gesto("comandar_golpe", 0.05, 1.7)
			j.corpo.solta_gesto(); if n <= alvo.length(): continue
			if ouviu == alvo or erros >= 3: fez = true; Sound.toca("nota", -3.0, PaintGap.ESCALA[r + 2]); fx.clarao(c + Vector3(0, 0, 0.5), 2.4, 0.3, 0.9, 1.1); await espera(0.4); hud.voz.ja(p.certo[r][0], p.certo[r][1]); await espera(1.5); continue
			erros += 1; Sound.toca("nega", -10.0, 1.2); var q: Array = p.sussurro if erros >= 2 else p.errou[0]; hud.voz.ja(q[0], String(q[1]) % _por_extenso(alvo) if "%s" in String(q[1]) else q[1]); await espera(1.6)
	await acaba()

func _por_extenso(s: String) -> String: return ", ".join(Array(s.split("")).map(func(k: String) -> String: return "curto" if k == "c" else "comprido"))
func _toque(c: Vector3, som: String, tom: float, cor: Color) -> void: Sound.toca(som, 0.0, tom); cam.treme(0.14); fx.onda(c + Vector3(0, 0, 0.5), 1.2, cor, 0.6, 0.10)
func _bate(c: Vector3, s: String, _d: bool) -> void:
	_toque(c, "responde", 1.0, Color("ffd873")); for k in s: await m.get_tree().create_timer(CURTO if k == "c" else COMPRIDO, false).timeout; _toque(c, "responde", 1.0, Color("ffd873"))
	await espera(0.5)
