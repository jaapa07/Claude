extends HandPick
## O livro que fugiu (pedido do capítulo 15). Primeiro, cercar: cada jogada fecha ou abre uma folha, e ele corre para outra pilha. Depois ele se abre: a história do barco não tem volta, e o jogador a desenha.
## passo: {antes, seguro: [quem, texto] (a quarta folha solta a mais antiga), cansa: [quem, texto] (depois de dez jogadas, cabe mais uma), dica: [quem, texto], cercado: falas, pagina: falas, fins: {voltas, alto, fundo, reto: texto}, diz: {o mesmo: [quem, texto]}, fim: falas}
func _cena(p: Dictionary) -> void:
	var v: RunawayBook = m.pedidos.vivo("runaway_book"); var o := v.global_position; com_dedo(); hud.cala(); Game.combate.gotas.visible = false; m.entra_cena(); var y := chao(o.x)
	await j.vai_para(Vector3(o.x - 2.2, y, 0.2), 2.8); j.vira(o); v.segura = 3; v.onde = 4; v.antes = -1; v._de = v.livro.position; v._ate = v._topo(4) + RunawayBook.FRENTE; v._pulo = 0.0
	var fora := m.gente.keys().filter(func(g: String) -> bool: return m.gente[g].visible); for g: String in fora: m.gente[g].visible = false
	cam.cena(Vector3(o.x + 1.6, y + 1.9, 4.5), Vector3(o.x + 1.6, y + 1.6, -2.95), 1.0, 40.0); await falas(p.antes); hud.cala(); hud.acaba_pressa(); m._em_cena = false; Game.cena = false; m.montado = true
	hud.objetivo("Feche as folhas e cerque o livro"); hud.dica("atacar", "Toque na folha para enrolar" if Game.toque else "Direção escolhe, ataque enrola"); var pts := range(RunawayBook.FOLHAS.size()).map(func(i: int) -> Vector3: return v.meio(i)); var n := 0; var avisou := false
	while true:
		var bom := RunawayBook.melhor(v.onde, v.antes, v.fechadas, v.segura); var i := await escolhe(pts, v.mostra, bom, true); n += 1; v.mostra(-1)
		if v.fechadas.size() == v.segura and i not in v.fechadas and not avisou: avisou = true; hud.voz.ja(p.seguro[0], p.seguro[1])
		v.mexe(i); j.corpo.gesto("comandar_golpe", 0.05, 1.9, j.lado < 0.0); await seg(0.45)
		if n >= 20 or not v.corre(): break                                                  # depois de vinte, ele para sozinho, de cansado
		if n == 10 or n == 15: v.segura += 1; hud.voz.ja(p.cansa[0], p.cansa[1])
		await seg(0.75); if n == 6 or n > 6 and n % 4 == 0: hud.voz.ja(p.dica[0], p.dica[1]); v.mostra(RunawayBook.melhor(v.onde, v.antes, v.fechadas, v.segura)); await seg(1.0)
	hud.tira_dica(); hud.objetivo(""); m.montado = false; m.entra_cena(); Sound.toca("completo", -4.0); v.treme(1.0); var b := v.to_global(v._topo(v.onde)); cam.cena(b + Vector3(0.5, 0.7, 3.4), b + Vector3(0, 0.15, 0), 0.9, 40.0); await falas(p.cercado); hud.cala(); v.treme(0.25); await falas(p.pagina); hud.cala()
	hud.acaba_pressa(); var f := WayHome.new(); hud.area.add_child(f); await f.pronto; var q := WayHome.jeito(f.pontos); await seg(0.5); f.escreve(p.fins[q]); await seg(0.05 * String(p.fins[q]).length() + 1.9); Game.dados.marcas.livro_fim = f.guarda(); Game.dados.marcas.livro_jeito = q; f.some(); await seg(0.5)
	v.dorme(Game.dados.marcas.livro_fim); var c := v.livro.global_position; fx.clarao(c + Vector3(0, 0.3, 0.3), 3.0, 0.7, 1.0, 1.2); Sound.toca("obra", -4.0); cam.cena(c + Vector3(0.0, 1.5, 3.1), c + Vector3(0, 0.1, 0), 1.0, 40.0); await espera(0.9); await falas([p.diz[q]]); await falas(p.fim); hud.cala()
	for g: String in fora: m.gente[g].visible = true
	sem_dedo(); Game.combate.gotas.visible = true; cam.volta(0.9)
