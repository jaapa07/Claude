extends Node
## As cinco páginas do deserto e a mão embaralhada, uma a uma: invoca, age, acerta, some.
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=1 --missao=8 --criterios=res://tools/testes/paginas_m2.gd [--so=arco,copia] [--fotos=pasta]   (com --fixed-fps 10 também)

const NOVAS := ["escorpiao", "arco", "ancora", "muralha", "copia"]
var j: PlayerController
var c: CombatManager
var inv: SummonManager
var base := Vector3.ZERO
var arena := Vector2.ZERO
var falhas := 0
var toques: Array = []
var fotos := ""

func _ready() -> void: process_mode = Node.PROCESS_MODE_ALWAYS; _roda()
func _quadro() -> void: await get_tree().physics_frame
func _seg(s: float) -> void:
	var t := 0.0; while t < s: await get_tree().process_frame; t += get_process_delta_time()
func _nota(ok: bool, nome: String, medida: String) -> void: falhas += 0 if ok else 1; print("%s  %s: %s" % ["PASSA " if ok else "FALHA ", nome, medida])
func _ate(f: Callable, max_: float) -> float:
	var t := 0.0; while not f.call() and t < max_: await get_tree().process_frame; t += get_process_delta_time(); j.inv = maxf(j.inv, 0.2)
	return t

func _limpa() -> void:
	for a in ["direita", "esquerda", "atacar", "defender", "pular", "esquivar"]: Input.action_release(a)
	c.limpa(); inv.embaralha(false); inv.limpa(); inv.descanso.zera(); await _seg(1.0); j.vida = 100.0; j.tinta.valor = j.tinta.maximo; j.inv = 0.0; j.aparece(base, 1.0); await _seg(0.3)

func _bicho(tipo: String, x: float, z := 0.0, vida := 0.0) -> InkEnemy:
	var e := c.cria(tipo, Vector3(base.x + x, base.y, z), {"arena": arena}); if vida > 0.0: e.vida_max = vida; e.vida = vida
	return e

func _chama(p: String) -> SummonAI:
	inv.livre_de_custo = true; inv.descanso.zera(); inv.invoca(p); await _ate(func() -> bool: return inv.ativa(p) != null, 3.0); return inv.ativa(p)

func _foto(nome: String) -> void:
	if fotos == "": return
	RenderingServer.render_loop_enabled = true; for i in 2: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg("%s/pagina_%s.jpg" % [fotos, nome], 0.9); RenderingServer.render_loop_enabled = false

func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; Game.dados.paginas = ["onca", "espada", "golem", "lanterna"] + NOVAS; Game.dados.atalhos = NOVAS.slice(0, 4); fotos = Game.valor("fotos"); if fotos != "": DirAccess.make_dir_recursive_absolute(fotos)
	Game.mudou.emit(); base = j.global_position; arena = Vector2(base.x - 7.5, base.x + 7.5); j.limite = arena; c.sem_mouse = true; c.flechou.connect(func(p: Vector3, em: Node) -> void: toques.append([p, em])); await _seg(0.8)
	var so := Game.valor("so"); for p in ["flecha"] + NOVAS + ["embaralha", "livro"]: if so == "" or p in so.split(","): await call("_" + p)
	await _limpa(); inv.livre_de_custo = false; print("PAGINAS M2: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

# ---------------------------------------------------------------- a API da flecha
func _flecha() -> void:
	await _limpa(); var a := _bicho("golem", 3.0, 0.0, 400.0); var b := _bicho("golem", 5.6, 0.0, 400.0); a.segura = true; b.segura = true; await _ate(func() -> bool: return a.estado != "nasce" and b.estado != "nasce", 4.0); await _seg(0.5); var va := a.vida; var vb := b.vida; toques.clear()
	c.flecha(j.global_position + Vector3(0.6, 1.2, 0), a.centro()); await _seg(0.4); await _foto("flecha"); await _seg(0.9); var em := toques.map(func(q: Array) -> Node: return q[1]); _nota(a.vida < va and b.vida < vb and a in em and b in em, "flecha atravessa", "tirou %.1f do primeiro e %.1f do segundo; avisou %d toques" % [va - a.vida, vb - b.vida, toques.size()])
	await _limpa(); var alvo := Node3D.new(); add_child(alvo); alvo.add_to_group("alvo_de_flecha"); alvo.global_position = base + Vector3(4.0, 2.6, 0); toques.clear(); c.flecha(base + Vector3(0.6, 1.2, 0), alvo.global_position, 1.0); await _seg(0.35); var luz := NightLight.em(alvo.global_position); await _seg(1.0)
	_nota(toques.size() >= 1 and toques[0][1] == alvo and luz > 0.9, "flecha acende um alvo da história", "%d aviso(s) no caminho todo, luz %.2f nele" % [toques.size(), luz]); alvo.queue_free(); toques.clear(); c.flecha(base + Vector3(0.6, 1.4, 0), base + Vector3(3.0, 0.0, 0)); await _seg(1.0); _nota(toques.size() == 1 and absf(toques[0][0].x - base.x - 3.0) < 0.9, "flecha finca no chão", "caiu em %.1f m" % (toques[0][0].x - base.x if not toques.is_empty() else -1.0))
	await _seg(5.0); _nota(NightLight._l.values().all(func(v: Vector4) -> bool: return absf(v.x - base.x) > 20.0 or v.w < 0.1) or not NightLight._l.keys().any(func(k: int) -> bool: var o := instance_from_id(k); return o in c._chamas), "a luz apaga", "nenhuma chama de flecha acesa depois de 5 s")

# ---------------------------------------------------------------- as páginas
func _arco() -> void:
	await _limpa(); var e := _bicho("golem", 5.5, 0.0, 600.0); e.segura = true; await _ate(func() -> bool: return e.estado != "nasce", 4.0); var s := await _chama("arco"); await _seg(0.5); var usa: bool = j.ag == j.arco; var v := e.vida
	Input.action_press("atacar"); await _seg(0.05); Input.action_release("atacar"); await _seg(0.9); var fraco := v - e.vida; v = e.vida; Input.action_press("atacar"); await _seg(0.85); await _foto("arco"); Input.action_release("atacar"); await _seg(0.8); var forte := v - e.vida
	_nota(usa and fraco > 0.0 and forte > fraco * 1.8, "arco: segurar carrega", "toque rápido %.1f, corda cheia %.1f" % [fraco, forte]); var atras := _bicho("mancha_viva", -4.0, 0.6, 90.0); e.morre(); await _seg(1.6); var va := atras.vida; Input.action_press("atacar"); await _seg(0.75); Input.action_release("atacar"); await _seg(0.6); _nota(not is_instance_valid(atras) or atras.vida < va, "arco: mira sozinho, até atrás", "virou para %.0f" % j.lado)
	Input.action_press("defender"); await _seg(0.4); var g := j.arma.guardando(); Input.action_release("defender"); await _seg(0.3); _nota(g and j.ag == j.arco, "arco: defender continua valendo", "guardou: %s, e o arco volta" % g); await _some_bem("arco", s); _nota(j.ag == j.arma and not j.arco.visible, "arco: devolve o ataque", "o golpe volta a ser o da arma")

func _some_bem(p: String, s: SummonAI) -> void:
	var d := s.ficha.duracao; var t := await _ate(func() -> bool: return inv.ativa(p) == null, d + 6.0); await _seg(1.2); _nota(t < d + 5.0 and not is_instance_valid(s), p + ": some sozinha", "a ficha pede %.0f s; saiu da memória" % d)

func _escorpiao() -> void:
	await _limpa(); var e := _bicho("sedento", 5.0, -0.5, 160.0); await _ate(func() -> bool: return e.estado != "nasce", 4.0); var s := await _chama("escorpiao"); var t := await _ate(func() -> bool: return e.envenenado(), 7.0); await _foto("escorpiao"); _nota(e.envenenado() and t < 6.0, "escorpião ferroa", "acha o alvo e envenena em %.1f s" % t)
	s.process_mode = Node.PROCESS_MODE_DISABLED; var v := e.vida; var t0 := e.t; e.t = 0.0; await _seg(1.5); var lento := e.t / 1.5 if e.t < 1.5 else 1.0; _nota(e.vida < v and e._lerdo > 0.0, "veneno escorre", "%.1f por segundo; o relógio dele correu %.0f%%" % [(v - e.vida) / 1.5, lento * 100.0]); s.process_mode = Node.PROCESS_MODE_INHERIT; t0 = 0.0
	await _some_bem("escorpiao", s); await _limpa(); var g := _bicho("golem", 3.0, 0.0, 500.0); g.segura = false; await _ate(func() -> bool: return g.estado != "nasce", 4.0); g.envenena(4.5, 3.0); v = g.vida; await _seg(1.2); _nota(g.chefe() and g.vida < v and g._lerdo_k >= InkEnemy.CHEFE_LENTO, "chefe sofre menos", "%.1f por segundo e pressa em %.0f%%" % [(v - g.vida) / 1.2, g._lerdo_k * 100.0])

func _ancora() -> void:
	await _limpa(); var l := [_bicho("mancha_viva", 4.0, 0.0, 200.0), _bicho("mancha_viva", 6.4, 0.8, 200.0), _bicho("sedento", 2.2, -0.8, 200.0)]; await _ate(func() -> bool: return l.all(func(e: InkEnemy) -> bool: return e.estado != "nasce"), 5.0); var s := await _chama("ancora"); await _ate(func() -> bool: return s.estado == "presa", 3.0); var antes: Array = l.map(func(e: InkEnemy) -> float: return absf(e.global_position.x - s._onde.x)); await _seg(0.35); await _foto("ancora"); await _seg(0.6)
	var depois: Array = l.map(func(e: InkEnemy) -> float: return absf(e.global_position.x - s._onde.x)); var presos := l.filter(func(e: InkEnemy) -> bool: return e.preso()).size(); _nota(presos >= 2 and depois.max() < 2.4 and depois.max() <= antes.max() + 0.1, "âncora prende e puxa", "%d de 3 presos; o mais longe foi de %.1f m para %.1f m" % [presos, antes.max(), depois.max()])
	var x: float = l[0].global_position.x; await _seg(1.0); _nota(absf(l[0].global_position.x - x) < 0.35, "preso não anda", "andou %.2f m em 1 s" % absf(l[0].global_position.x - x)); var q: Array = l.map(func(e: InkEnemy) -> float: return e.vida); _nota(q.min() < 200.0, "âncora fere", "vidas: %s de 200" % [q]); await _some_bem("ancora", s)
	await _limpa(); var g := _bicho("golem", 4.0, 0.0, 500.0); await _ate(func() -> bool: return g.estado != "nasce", 4.0); g.prende(3.0); _nota(not g.preso() and g._lerdo > 0.0, "chefe não prende, só fica lento", "pressa em %.0f%%" % (g._lerdo_k * 100.0))

func _muralha() -> void:
	await _limpa(); var s := await _chama("muralha"); await _seg(0.8); var x := s.global_position.x; var v := j.vida; var o := c.atira(j.global_position + Vector3(6.0, 0.9, 0), j.centro(), 9.0, 8.0); j.inv = 0.0; var t := 0.0
	while is_instance_valid(o) and t < 2.0: await _quadro(); t += get_physics_process_delta_time()
	_nota(j.vida == v and s.parados == 1, "muralha para o orbe", "vida %d de %d" % [j.vida, v]); j.inv = 0.0; var r := c.golpe_em(Vector3(x - 0.4, base.y + 0.8, 0), 1.3, 20.0, Vector3(x + 1.4, base.y + 0.8, 0)); _nota(r == "defendeu" and j.vida == v, "muralha para o golpe", r)
	var e := _bicho("mancha_viva", x - base.x + 3.0, 0.0, 200.0); await _ate(func() -> bool: return e.preso(), 6.0); var colou := e.preso(); await _foto("muralha"); _nota(colou and e.global_position.x > x, "quem encosta fica preso", "a %.2f m da parede, do lado de fora" % (e.global_position.x - x)); c.limpa()
	Input.action_press("direita"); await _seg(0.8); var parou := j.global_position.x < x; Input.action_press("pular"); await _ate(func() -> bool: return j.global_position.x > x - 0.2, 1.2); j.velocity.x = 0.0; Input.action_release("direita"); Input.action_release("pular"); await _seg(0.6); await _foto("muralha_em_cima")
	_nota(parou and j.is_on_floor() and absf(j.global_position.y - base.y - s.alto) < 0.15, "dá para subir nela", "parou nela: %s; de pé a %.2f m do chão" % [parou, j.global_position.y - base.y]); await _some_bem("muralha", s)
	await _limpa(); s = await _chama("muralha"); await _seg(0.6); for k in 9: if is_instance_valid(s) and not s._fim: s._gasta(20.0, s.centro())
	_nota(s._fim, "muralha rasga", "aguenta uns %d de dano" % int(s.RESISTE))

func _copia() -> void:
	await _limpa(); var s := await _chama("copia"); await _seg(0.4); await _foto("copia_gemas"); inv.invoca("golem"); await _ate(func() -> bool: return inv.ativa("golem") != null, 3.0); await _seg(0.9); var l := inv.ativos.filter(func(a: SummonAI) -> bool: return a.pagina == "golem"); var d: Array = l.filter(func(a: SummonAI) -> bool: return a.duplo); await _foto("copia")
	_nota(l.size() == 2 and d.size() == 1 and is_equal_approx(d[0].ficha.dano, l[0].ficha.dano * 0.5) and d[0].ficha.duracao == l[0].ficha.duracao * 0.5, "cópia dobra a próxima", "%d golens; o segundo com dano %.0f e %.0f s" % [l.size(), d[0].ficha.dano if not d.is_empty() else 0.0, d[0].ficha.duracao if not d.is_empty() else 0.0]); await _seg(0.5); _nota(inv.ativa("copia") == null, "cópia se gasta", "uma vez só")
	for p: String in ["onca", "espada", "lanterna", "arco", "ancora", "muralha", "escorpiao"]:
		await _limpa(); await _chama("copia"); inv.invoca(p); await _ate(func() -> bool: return inv.ativa(p) != null, 3.0); await _seg(1.4); var n := inv.ativos.filter(func(a: SummonAI) -> bool: return a.pagina == p).size(); if p == "arco": Input.action_press("atacar"); await _seg(0.4); Input.action_release("atacar"); await _seg(0.1); n = mini(n, c.get_children().filter(func(f: Node) -> bool: return f.has_method("voando") and f.voando()).size())
		_nota(n == 2, "cópia de " + p, "%d em cena" % n)
	await _limpa(); s = await _chama("copia"); await _some_bem("copia", s)

func _embaralha() -> void:
	await _limpa(); inv.livre_de_custo = false; Game.dados.atalhos = ["onca", "golem", "espada", "escorpiao"]; inv.embaralha(true); var certos := 0; var trocou := 0; var caro := 0
	for k in 4:
		inv.descanso.zera(); inv.limpa(); await _seg(1.3); inv._sorteia(); if k == 1: await _foto("embaralha")
		var quer := inv.proxima; var i := 0; while inv.atalho(i) == quer: i += 1
		var aperta := inv.atalho(i); var mao := range(4).map(func(q: int) -> String: return inv.atalho(q)); j.tinta.valor = j.tinta.maximo; var tinta := j.tinta.valor; Input.action_press("pagina_%d" % (i + 1)); await _seg(0.07); Input.action_release("pagina_%d" % (i + 1)); var gasto := tinta - j.tinta.valor; await _ate(func() -> bool: return inv.ativa(quer) != null, 3.0)
		if inv.ativa(quer) and inv.ativa(aperta) == null: certos += 1
		if range(4).any(func(q: int) -> bool: return inv.atalho(q) != mao[q]): trocou += 1
		if gasto > minf(SummonManager.ficha(aperta).custo, SummonManager.ficha(quer).custo) + 0.6: caro += 1
	_nota(certos == 4 and trocou == 4 and caro == 0, "embaralha", "%d de 4 vezes saiu a que a gota mostrava, e não a apertada; cartas trocaram %d vezes; cobrou a mais %d vezes" % [certos, trocou, caro]); inv.embaralha(false); _nota(inv.atalho(0) == "onca" and inv.atalho(3) == "escorpiao", "embaralha desligada", "a mão volta como era"); Game.dados.atalhos = NOVAS.slice(0, 4)

func _livro() -> void:
	await _limpa(); var h := Game.hud.livro; h.abre(); await _seg(0.1); h._escolhe(BookScreen.ORDEM.find("escorpiao")); await _seg(0.1); if fotos != "": Engine.time_scale = 1.0; await _seg(0.6); await _foto("livro")
	_nota(h.aberto and BookScreen.quantas() == 14 and h.escolhida() == "escorpiao" and Weakness.vence("escorpiao").size() > 0, "no livro", "%d páginas; o escorpião vence %s" % [BookScreen.quantas(), Weakness.vence("escorpiao")]); h.fecha(); await _seg(0.4)
