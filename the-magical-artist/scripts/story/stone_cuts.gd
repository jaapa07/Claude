extends HandPick
## As marcas na pedra (pedido do capítulo 12): a {sigrid} treinou aqui sozinha, e as pedras guardam os golpes. O jogador vê a ordem e repete cada corte na mesma direção, com a arma.
## Na última pedra falta uma marca: não é corte, é a hora de defender. É isso que ele leva: a defesa na hora certa passa a devolver mais tinta (player_controller.gd).
## passo: {pedras: [{x, z, cortes: [direções], tam, gira}], antes, certo: [[quem, texto]...], errou: [quem, texto], falta: falas, cedo: [quem, texto], fim: falas}
const LUZ := Color("9fe0ff")
const NOMES := {"direita": "Direita", "esquerda": "Esquerda", "cima": "Para cima", "baixo": "Para baixo"}

func _cena(p: Dictionary) -> void:
	var s: StoneMarks = Game.missoes.pedidos.vivo("stone_marks"); var n := s.pedras.size(); com_dedo(); Game.combate.gotas.visible = false; m.entra_cena(); var meio: Vector3 = s.pedras[int(n / 2.0)].face.global_position; cam.cena(meio + Vector3(0, 0.9, 8.0), meio + Vector3(0, 0.1, 0), 1.0, 40.0); await falas(p.antes); hud.cala(); await m.sai_cena(0.3)
	var atras := {}; var fila := 0                                                              # a turma assiste de trás, sem tapar as pedras
	for v: Villager in m.gente.values():
		if absf(v.global_position.x - j.global_position.x) < 9.0 and v.papel != "sigrid": atras[v] = v._atras; v.segue(0.0); v.vai(s.pedras[0].face.global_position.x - 3.4 - 0.9 * fila); fila += 1
	for k in n:
		var q: Dictionary = s.pedras[k]; var f: Vector3 = (q.face as Node3D).global_position; var onde := Vector3(f.x - 1.35, chao(f.x - 1.35), f.z + 1.0)
		if k == 0: await comeca(onde, f)
		else: Game.cena = true; await j.vai_para(onde, 2.8); j.vira(f); Game.cena = false; m.montado = true
		cam.cena(f + Vector3(-0.35, 0.25, 4.6), f + Vector3(-0.35, -0.05, 0), 0.8, 38.0); await seg(0.8); var calma := 1.0; var ok := false; var voltas := 0
		while not ok:
			hud.tira_dica(); hud.objetivo("Veja a ordem dos cortes"); await seg(0.35); for i in (q.cortes as Array).size(): await _mostra(s, k, i, calma)
			hud.objetivo("Repita os cortes: %d" % (q.cortes as Array).size()); hud.dica("atacar", "Passe o dedo na direção do corte" if Game.toque else "Segure a direção e ataque"); ok = true
			for i in (q.cortes as Array).size():
				var certo: String = q.cortes[i]; var sopra := func() -> void: hud.palavras.diz(NOMES[certo], f + Vector3(0, 1.0, 0.2), Color("ffd98a"), 50, 1.6)
				if voltas > 1: sopra.call()
				var r := await risco(certo, sopra); await _corta(r, f, i); if r != certo: ok = false; break
				s.cor(k, i, LUZ); Sound.toca("nota", -3.0, PaintGap.ESCALA[mini(i + k, 6)]); await seg(0.10)
			if not ok: voltas += 1; calma = 1.5; Sound.toca("nega", -6.0); hud.voz.ja(p.errou[0], p.errou[1]); for i in (q.cortes as Array).size(): s.cor(k, i, StoneMarks.ESCURO)
			if not ok: await seg(0.9)
		fx.clarao(f + Vector3(0, 0, 0.3), 2.2, 0.4, 0.9, 1.1); Sound.toca("completo", -5.0); hud.tira_dica(); hud.objetivo(""); if k < (p.certo as Array).size(): hud.voz.ja(p.certo[k][0], p.certo[k][1])
		await seg(1.3)
	for k in n: for i in (s.pedras[k].cortes as Array).size(): s.cor(k, i, StoneMarks.GUARDADO)
	hud.tira_dica(); hud.objetivo(""); m.entra_cena(); await falas(p.falta); hud.cala(); m._em_cena = false; Game.cena = false; m.montado = true; await _guarda(p, s.pedras[n - 1].face.global_position); sem_dedo(); await acaba(); m.entra_cena(); await falas(p.fim); hud.cala(); Game.combate.gotas.visible = true; for v: Villager in atras: if is_instance_valid(v): v.segue(atras[v])

## O corte corre na pedra, do começo para o fim: é assim que se lê a direção.
func _mostra(s: StoneMarks, k: int, i: int, calma: float) -> void:
	var q: Dictionary = s.pedras[k]; var pts := StoneMarks.traco(q.cortes[i], i); var o: MeshInstance3D = HammerBeat.fita(pts, 0.16, 0.0, 0.0, Color("ffe7a0")); (q.face as Node3D).add_child(o); o.position.z = 0.02; Sound.toca("pena", -4.0, 0.9 + 0.1 * i); var t := 0.0; var dur := 0.34 * calma
	while t < dur: await passa(); t += dt(); HammerBeat.refita(o, pts, 0.16, clampf(t / dur, 0.0, 1.0))
	var fim := (q.face as Node3D).global_position + Vector3(pts[-1].x, pts[-1].y, 0.1); fx.respingo(fim, Vector3(pts[-1].x - pts[0].x, pts[-1].y - pts[0].y, 0.3) * 2.0, 2.0, 5, [Color("ffe7a0"), Color("ffffff")], 0.05, 0.4); await seg(0.26 * calma); o.queue_free()

func _corta(r: String, f: Vector3, i: int) -> void:
	j.corpo.base("ataque_%d" % (1 + i % 3), 0.05, 1.5); Sound.toca("corte", -2.0, 0.95 + 0.07 * i); var pts := StoneMarks.traco(r, i); var o := HammerBeat.fita(pts, 0.22, 0.0, 0.0, LUZ); Game.nivel.add_child(o); o.global_position = f + Vector3(0, 0, 0.06); var t := 0.0
	while t < 0.16: await passa(); t += dt(); HammerBeat.refita(o, pts, 0.22, clampf(t / 0.16, 0.0, 1.0))
	var d: Vector2 = StoneMarks.RUMO[r]; fx.respingo(f + Vector3(pts[-1].x, pts[-1].y, 0.2), Vector3(d.x, d.y + 0.2, 0.4), 3.6, 12, InkFx.AZUL, 0.07, 0.5); cam.treme(0.2); m.get_tree().create_timer(0.3).timeout.connect(o.queue_free); await seg(0.16); j.corpo.base("loco", 0.2)

## O golpe que falta: o anel se fecha, e a hora de defender é quando os dois se encontram. Sem pressa e sem castigo.
func _guarda(p: Dictionary, f: Vector3) -> void:
	hud.objetivo("Defenda quando os anéis se encontrarem"); hud.dica("defender", "Defenda na hora certa"); var anel := RingTime.new(0.42); Game.nivel.add_child(anel); anel.global_position = f + Vector3(0, -0.05, 0.35); var feitas := 0; var t := 1.5
	while feitas < 3:
		await passa(); t -= dt(); anel.poe(clampf(t / 1.5, -0.4, 1.0)); var quer := robo() and absf(t) < 0.03
		if Input.is_action_just_pressed("defender") or quer:
			if absf(t) < 0.24:
				feitas += 1; anel.acerta(true); j.corpo.gesto("comandar", 0.05); Sound.toca("aparada", -2.0, 0.95 + 0.08 * feitas); fx.clarao(anel.global_position, 2.4, 0.3, 1.2, 1.4); fx.onda(j.global_position, 1.8); cam.treme(0.3); await seg(0.7); t = 1.5 - 0.15 * feitas
			else: anel.acerta(false); Sound.toca("nega", -10.0); hud.voz.ja(p.cedo[0], p.cedo[1]); await seg(0.5); t = 1.5
		elif t < -0.3: t = 1.5
	hud.tira_dica(); hud.objetivo(""); anel.queue_free(); j.corpo.solta_gesto()
