extends HandGame
## Bater com o cabo do pincel até alguém ouvir: o portão fechado, ou o sino da ronda. passo: {x, z, alvo: [x, y, z], n, som: [nome, tom], dica, falas: {"1": [quem, texto]}, onda: raio, cor}

func _cena(p: Dictionary) -> void:
	var a: Array = p.alvo; var c := m.bichos.ponto(a[0], a[2]) + Vector3(0, a[1], 0); await comeca(m.bichos.ponto(p.x, p.z), c); var l := signf(c.x - j.global_position.x); if l == 0.0: l = 1.0
	cam.cena(c + Vector3(-l * 2.2, 0.5, p.get("dist", 6.4)), c + Vector3(-l * 0.7, -0.35, 0), 1.0, 40.0); hud.dica("atacar", p.dica); await espera(0.7); var parado := 0.0
	for i in int(p.n):
		parado = 0.0
		while true:
			await passa(); parado += dt(); m.pede_golpe = parado > 0.5
			if apertou() and parado > 0.3 or Game.auto and parado > 0.6: break
		m.pede_golpe = false; j.corpo.gesto("comandar_golpe", 0.05, 1.5); await espera(0.16); var u := float(i + 1) / float(p.n)
		Sound.toca(p.som[0], 0.0, p.som[1]); cam.treme(0.25 + 0.35 * u); fx.onda(Vector3(c.x, c.y, c.z + 0.5), float(p.get("onda", 1.6)) * (0.6 + u), Color(p.get("cor", "ffd873")), 0.7, 0.10); fx.clarao(c + Vector3(0, 0, 0.5), 1.8 + 1.4 * u, 0.25, 0.8, 1.0); fx.respingo(c + Vector3(0, 0, 0.4), Vector3(0, 0.4, 1), 3.0, 8, InkFx.AZUL, 0.07, 0.6)
		var k := str(i + 1); if p.get("falas", {}).has(k): hud.voz.ja(p.falas[k][0], p.falas[k][1])
		await espera(p.get("entre", 0.35)); j.corpo.solta_gesto()
	await acaba()
