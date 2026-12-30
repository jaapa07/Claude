extends "res://tools/testes/criterios.gd"
## Confere, um por um, os itens que deixam a luta gostosa (docs/DIVERSAO.md).
## godot --headless --path . --fixed-fps 60 -- --robo --criterios=res://tools/testes/diversao.gd --missao=8 [--so=combo,esquiva]
## Com tela e --fotos=pasta, fotografa cada um.

const ITENS := ["combo", "esquiva", "volta", "retoque", "tracos", "fraquezas", "pincelada", "quebra", "gotas", "respingos", "fechaduras", "lacunas"]
var pasta := ""
var _vantagens := [1.0, 1.0]                         # vantagem e desvantagem de verdade; nos outros testes elas valem 1, para os números saírem limpos

func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; Game.dados.paginas = TODAS.duplicate(); Game.dados.atalhos = TODAS.slice(0, 4); Game.dados.especial = true; Game.dados.ensinos = Game.ajuste.ensina.keys(); Game.mudou.emit(); base = j.global_position; Game.missoes.alvo_x = 9999.0; arena = Vector2(base.x - 7.0, base.x + 7.0); j.limite = arena; await _seg(1.0)      # a missão não anda enquanto se mede
	_vantagens = [Game.ajuste.fraquezas.vantagem, Game.ajuste.fraquezas.desvantagem]; _pesa(false)
	pasta = Game.valor("fotos") if DisplayServer.get_name() != "headless" else ""; if pasta != "": DirAccess.make_dir_recursive_absolute(pasta)
	for i: String in (Game.valor("so").split(",") if Game.pedido("so") else PackedStringArray(ITENS)):
		if i == "lacunas" and Game.missoes.atual != 11: print("  lacunas: rode com --missao=11 (o caminho inteiro livre)"); continue
		await _limpa(); await call("_t_" + i)
	print("DIVERSAO: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

func _pesa(sim: bool) -> void: Game.ajuste.fraquezas.vantagem = _vantagens[0] if sim else 1.0; Game.ajuste.fraquezas.desvantagem = _vantagens[1] if sim else 1.0

func _foto(nome: String) -> void:
	if pasta == "": return
	RenderingServer.render_loop_enabled = true; for i in 2: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [pasta, nome]); RenderingServer.render_loop_enabled = false

## Um monstro que não morre nem ataca, para apanhar à vontade.
func _boneco(tipo: String, x := 1.7, z := 0.0) -> InkEnemy:
	var e := c.cria(tipo, Vector3(base.x + x, base.y, z), {"arena": arena}); await _seg(1.1); e.vida_max = 99999.0; e.vida = 99999.0; e.segura = true; e.muda("espera"); e.vel = Vector3.ZERO; e.global_position = Vector3(base.x + x, e.global_position.y if tipo == "olho" else base.y, z); return e      # ele pode ter começado um bote enquanto nascia

# ---------------------------------------------------------------- 1. Traço Vivo
func _t_combo() -> void:
	var t := c.traco; var r: Array[String] = []; t.quebra(); await _seg(0.2)
	for g in ["corte1", "corte2", "estocada"]: t.conta(g); await _seg(0.2)
	r.append("três golpes diferentes: x%d" % t.nivel); var ok := t.nivel == 2; t.quebra(); await _seg(0.3); var s := 0.0; var topo := 1
	for i in 60:                                                                          # só o mesmo golpe, sem parar
		t.conta("corte1"); topo = maxi(topo, t.nivel); await _seg(0.3); s += 0.3
		if not t.ligado() and i > 3: break
	r.append("o mesmo golpe sem parar: nunca passa de x%d e seca em %.1f s" % [topo, s]); ok = ok and topo <= 2 and s < 9.0; t.quebra(); await _seg(0.3); topo = 1
	for i in 60: t.conta(["corte1", "corte2", "estocada"][i % 3]); topo = maxi(topo, t.nivel); await _seg(0.2)                     # só apertar atacar, no ritmo mais rápido que houver
	r.append("só os três golpes da arma: nunca passa de x%d" % topo); ok = ok and topo == 3; t.quebra(); await _seg(0.3); var n := 0; var l := ["corte1", "corte2", "estocada", "onca", "aparada", "giro", "espada", "guiada"]
	while t.nivel < 4 and n < 60: t.conta(l[n % l.size()]); n += 1; await _seg(0.2)
	r.append("misturando de tudo: x4 no golpe %d" % n); ok = ok and n <= 16; s = 0.0; var niveis := [4]
	c.cria("mancha_viva", Vector3(base.x + 6.0, base.y, -2.0), {"arena": arena, "nasce_t": 99.0})
	while t.ligado() and s < 20.0: await _quadro(); s += 1.0 / 60.0; if t.nivel != niveis.back(): niveis.append(t.nivel)
	r.append("parado: seca %s em %.1f s" % [niveis, s]); ok = ok and niveis == [4, 3, 2, 1] and s > 3.0 and s < 9.0
	for g in l: t.conta(g); await _seg(0.15)
	var antes := t.nivel; j.inv = 0.0; Input.action_press("defender"); await _seg(0.1); var q := j.recebe(5.0, j.centro() + Vector3(1, 0, 0)); Input.action_release("defender"); var aparou := t.nivel; await _seg(0.5); j.inv = 0.0; j.recebe(5.0, j.centro() + Vector3(1, 0, 0)); r.append("%s com x%d: segue x%d; ferido: x%d" % [q, antes, aparou, t.nivel]); ok = ok and q == "aparou" and aparou >= antes and t.nivel == 1 and not t.ligado()
	_nota(ok, "Traço Vivo, a regra", "; ".join(r)); await _limpa()
	# de verdade, com a arma na mão: só apertando atacar, e depois misturando
	var medidas := {}
	for modo in ["só cortes", "cortes, pulo e onça"]:
		await _limpa(); var e := await _boneco("golem", 3.0); e.firme = 1.0; e.vel = Vector3.ZERO; t.melhor = 1; t.quebra(); j.tinta.valor = 0.0; var ganho := 0.0; var em := 0.0; var ate4 := -1.0; if modo != "só cortes": inv.livre_de_custo = true; inv.invoca("onca")
		for i in 600:
			j.inv = 1.0; e.vel = Vector3.ZERO; if i % 12 == 0: Input.action_press("atacar")
			elif i % 12 == 3: Input.action_release("atacar")
			if modo != "só cortes" and i % 110 == 60: Input.action_press("pular")
			if i % 110 == 70: Input.action_release("pular")
			var v := j.tinta.valor; await _quadro(); ganho += maxf(j.tinta.valor - v, 0.0); if j.tinta.valor > 60.0: j.tinta.valor = 0.0
			em += float(t.nivel); if t.nivel == 4 and ate4 < 0.0: ate4 = i / 60.0
		inv.livre_de_custo = false; Input.action_release("atacar"); medidas[modo] = "melhor x%d, média x%.1f, x4 em %.1f s, %.0f de tinta em 10 s" % [t.melhor, em / 600.0, ate4, ganho]
	print("        ", medidas); _nota(int(medidas["só cortes"].substr(8, 1)) in [2, 3] and medidas["cortes, pulo e onça"].begins_with("melhor x4"), "Traço Vivo, na luta", "só apertar atacar não passa do x3; misturar chega ao x4"); await _limpa()
	if pasta != "":
		var e := await _boneco("mancha_viva", 1.8)
		for k in 4:
			t.quebra(); await _seg(1.2); e.global_position = Vector3(base.x + 1.8, base.y, 0.0); j.aparece(base, 1.0); t.pontos = float(Game.ajuste.combo.niveis[k]); t._confere(); Input.action_press("atacar"); await _seg(0.12); Input.action_release("atacar"); await _seg(maxf(float(j.arma.call("demora")) - 0.02, 0.26) if j.arma.has_method("demora") else 0.26); await _foto("combo_x%d" % (k + 1))
		t._cansou = 0.8; t.resta = 1.3; await _seg(0.3); await _foto("combo_varie"); await _limpa()

# ---------------------------------------------------------------- 2. esquiva perfeita
## O golpe está a um triz de chegar? (o reflexo de quem joga bem)
func _a_um_triz(e: InkEnemy) -> bool:
	for o in c.orbes: if o.hostil and o.global_position.distance_to(j.centro()) < 1.5: return true
	if not is_instance_valid(e) or not e.vivo(): return false
	var l := absf(e.global_position.x - j.global_position.x)
	match e.tipo + ":" + e.estado:
		"mancha_viva:bote": return l < e.raio + 1.1
		"onca:golpe": return e.t > 0.20 and e.t < 0.36
		"onca:salto": return e.t > 0.68 and e.t < 0.84
		"onca:corre": return l < 3.0
		"golem:esmaga": return e.t > 0.84 and e.t < 0.92
		"golem:varre": return e.t > 0.55 and e.t < 0.75
	return false

func _t_esquiva() -> void:
	var a: Dictionary = Game.ajuste.esquiva; var conta := [0]; var soma := func(_de: Vector3) -> void: conta[0] += 1
	j.por_um_fio.connect(soma); j.tinta.valor = 20.0; j.brilho = 10.0; var t := c.traco; t.quebra(); var v := j.vida; await _evento("esquivar"); await _seg(0.05); var ti := j.tinta.valor; var br := j.brilho
	for i in 5: j.recebe(12.0, j.centro() + Vector3(1.0, 0, 0)); await _quadro()
	var lento := Engine.time_scale; var vulto := j.vulto.visible; var ok: bool = conta[0] == 1 and absf(j.tinta.valor - ti - float(a.tinta)) < 1.5 and absf(j.brilho - br - float(a.brilho)) < 0.5 and j.vida == v and lento < 0.5 and vulto and t.pontos > 0.0; var n := 0
	while Engine.time_scale < 1.0 and n < 120: await _quadro(); n += 1
	await _seg(1.2); ok = ok and not j.vulto.visible and n < 40
	_nota(ok, "esquiva perfeita, a regra", "cinco toques do mesmo golpe comemoram %d vez; tinta +%.0f, brilho +%.0f, vida igual: %s; mundo a %.0f%% por %d quadros; silhueta apareceu e sumiu: %s" % [conta[0], j.tinta.valor - ti, j.brilho - br, j.vida == v, lento * 100.0, n, vulto and not j.vulto.visible])
	conta[0] = 0; await _evento("esquivar"); await _seg(0.28); j.recebe(0.0, j.centro() + Vector3(1.0, 0, 0)); await _seg(0.8); _nota(conta[0] == 0, "esquiva fora da hora", "comemorou %d vez" % conta[0]); j.inv = 0.0
	for tipo: String in ["mancha_viva", "olho", "onca", "golem"]:
		await _limpa(); conta[0] = 0; var ferido := [0]; var fere := func() -> void: ferido[0] += 1
		j.feriu.connect(fere); var e := c.cria(tipo, Vector3(base.x + 4.0, base.y, 0.0), {"arena": arena}); e.vida_max = 99999.0; e.vida = 99999.0; var s := 0.0
		while s < 25.0:
			await _quadro(); s += 1.0 / 60.0; j.vida = 100.0
			if is_instance_valid(e) and j.estado == PlayerController.LIVRE:
				if _a_um_triz(e): await _evento("esquivar")
				elif absf(j.global_position.x - base.x) > 3.0: j.aparece(base, signf(e.global_position.x - base.x))
		j.feriu.disconnect(fere); _nota(conta[0] >= 3 and conta[0] >= ferido[0] * 2, "esquiva contra " + tipo, "em 25 s: %d por um fio, %d feridas" % [conta[0], ferido[0]])
	j.por_um_fio.disconnect(soma); await _limpa()
	if pasta != "":
		var e := await _boneco("mancha_viva", 1.6); Game.hud.palavras.limpa(); await _evento("esquivar"); await _seg(0.06); j.recebe(8.0, e.centro()); for i in 6: await _quadro()
		await _foto("esquiva_1"); for i in 12: await _quadro()
		await _foto("esquiva_2"); for i in 14: await _quadro()
		await _foto("esquiva_3"); await _limpa()

# ---------------------------------------------------------------- quase lá: a volta rápida
func _t_volta() -> void:
	var m := Game.missoes; var q := Game.hud.quase; var ok := true; var r: Array[String] = []; Game.dados.marcas = {}; var p := {"volta_x": base.x}
	for caso: Array in [["onca", 0.62, Vector2i.ZERO, false, "Faltavam 38%"], ["onca", 0.881, Vector2i.ZERO, false, "Faltava só 12%"], ["onca", 0.9996, Vector2i.ZERO, true, "Faltava só 1%"], ["golem", 0.55, Vector2i.ZERO, true, "Faltavam 45%"], ["mancha_viva", 5.0 / 7.0, Vector2i(5, 7), false, "Faltavam só 2"]]:
		var e := await _boneco("mancha_viva", 3.0); j.inv = 0.0; j.recebe(9999.0, e.centro()); var s := 0.0; var viu := 0.0; var leu := ""; m._caiu(arena, p, caso[0], caso[1], caso[2]); await _quadro()
		while (j.estado != PlayerController.LIVRE or Game.hud.pincel.coberta or Game.hud.pincel.visible) and s < 6.0:
			if caso[3] and s > 0.1 and s < 0.12: Input.parse_input_event(_tecla(true))                    # quem ainda batia no botão quando caiu
			if caso[3] and s > 0.70 and s < 0.72: Input.parse_input_event(_tecla(true))
			await _quadro(); s += 1.0 / 60.0; if q.visible: viu += 1.0 / 60.0; leu = q._titulo.text
		while q.visible and viu < 6.0: await _quadro(); viu += 1.0 / 60.0
		var teto := 1.15 if caso[3] else 1.75; r.append("%s em %.1f s%s, à vista por %.1f s (%s)" % [leu, s, " com um toque" if caso[3] else "", viu, q._sub.text]); ok = ok and leu == caso[4] and s <= teto and s > 0.7 and viu > 1.0 and j.vida == Game.dados.vida_max and c.vivos() == 0
		await _seg(0.4)
	ok = ok and is_equal_approx(float(Game.dados.marcas.values()[0]), 0.9996); Game.dados.marcas = {}; Game.folga = 0.0; _nota(ok, "quase lá e volta rápida", "; ".join(r)); await _limpa()
	if pasta != "":
		for k: Array in [["onca", 0.88, 0.61, Vector2i.ZERO], ["golem", 0.47, 0.72, Vector2i.ZERO], ["mancha_viva", 5.0 / 7.0, 0.0, Vector2i(5, 7)]]:
			Game.dados.marcas = {m._chave_da_luta(): k[2]}; await _boneco("mancha_viva", 2.0); j.inv = 0.0; j.recebe(9999.0, j.centro() + Vector3(1, 0, 0)); m._caiu(arena, p, k[0], k[1], k[3]); await _seg(0.40); await _foto("volta_%s_0" % k[0]); await _seg(0.55); await _foto("volta_%s_1" % k[0]); await _seg(0.62); await _foto("volta_%s_2" % k[0]); await _seg(0.45); await _foto("volta_%s_3" % k[0]); await _seg(1.4); await _limpa()
		Game.dados.marcas = {}; var o := await _boneco("onca", 4.0); Game.hud.chefe(o, 0.55); await _seg(1.2); o.vida = o.vida_max * 0.47; await _seg(0.4); await _foto("volta_marca_0"); o.vida = o.vida_max * 0.42; await _seg(0.30); await _foto("volta_marca_1"); Game.hud.chefe(null); await _limpa()

func _tecla(v: bool) -> InputEventKey: var t := InputEventKey.new(); t.keycode = KEY_H; t.physical_keycode = KEY_H; t.pressed = v; return t

# ---------------------------------------------------------------- retoque: a mesma tinta que cura
## Com a tecla de verdade: uma ação inventada soltaria a direção que ele segura.
func _aperta_livro(v: bool) -> void: var a := InputEventKey.new(); a.keycode = KEY_Q; a.physical_keycode = KEY_Q; a.pressed = v; Input.parse_input_event(a)

func _t_retoque() -> void:
	var r := j.retoque; var liv := Game.hud.livro; var ok := true; var d: Array[String] = []; var ens: Array = Game.dados.ensinos.duplicate(); Game.dados.vida_max = 100.0; j.tinta.maximo = 100.0; Game.dados.ensinos.erase("retoque"); await _limpa(); await _seg(0.6)
	j.vida = 60.0; j.tinta.valor = 90.0; _aperta_livro(true); await _seg(0.08); _aperta_livro(false); await _seg(0.1); var abriu := liv.aberto; liv.fecha(); await _seg(0.4); d.append("toque curto %s o livro" % ("abre" if abriu else "NÃO abre")); ok = ok and abriu and j.vida == 60.0
	j.vida = 45.0; await _seg(0.2); var ensinou: bool = "retoque" in Game.dados.ensinos and Game.hud._dica_acao == "retocar"; j.vida = 60.0; j.tinta.valor = 90.0; var x0 := j.global_position.x; _aperta_livro(true); Input.action_press("direita"); var s := 0.0; var f_max := 0.0
	while j.vida <= 60.0 and s < 3.0: await _quadro(); s += 1.0 / 60.0; f_max = maxf(f_max, r.fracao())
	Input.action_release("direita"); var gastou := 90.0 - j.tinta.valor; _aperta_livro(false); await _seg(0.3); var andou := absf(j.global_position.x - x0)
	d.append("ensina na metade: %s; segurar cura %.0f em %.2f s, gasta %.0f, anel até %.2f, andou %.2f m" % [ensinou, j.vida - 60.0, s, gastou, f_max, andou]); ok = ok and ensinou and is_equal_approx(j.vida, 88.0) and s > 0.8 and s < 1.1 and gastou > 24.0 and f_max > 0.9 and andou < 1.6 and not liv.aberto and not r.fazendo
	j.vida = 30.0; j.tinta.valor = 95.0; _aperta_livro(true); await _seg(2.3); _aperta_livro(false); await _seg(0.3); d.append("segurando 2,3 s: vida 30 → %.0f" % j.vida); ok = ok and is_equal_approx(j.vida, 86.0)
	j.vida = 60.0; j.tinta.valor = 90.0; j.inv = 0.0; _aperta_livro(true); await _seg(0.6); var fazia := r.fazendo; j.recebe(8.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.05); var parou := not r.fazendo and is_equal_approx(j.vida, 52.0) and j.tinta.valor > 85.0; s = 0.0
	while j.vida < 60.0 and s < 3.0: await _quadro(); s += 1.0 / 60.0
	_aperta_livro(false); await _seg(0.3); d.append("ferido no meio: %s; continua segurando e em %.2f s está com %.0f" % ["para sem gastar" if parou else "NÃO parou", s, j.vida]); ok = ok and fazia and parou and is_equal_approx(j.vida, 80.0) and s < 2.0
	j.vida = 60.0; j.tinta.valor = 90.0; j.inv = 0.0; _aperta_livro(true); await _seg(0.6); j.recebe(8.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.08); _aperta_livro(false); await _seg(0.5); d.append("ferido e solta: %s" % ("nada abre" if not liv.aberto and not r.fazendo else "ABRIU")); ok = ok and not liv.aberto and not r.fazendo and is_equal_approx(j.vida, 52.0)
	j.vida = 60.0; j.tinta.valor = 90.0; _aperta_livro(true); await _seg(0.5); fazia = r.fazendo; Input.action_press("esquivar"); await _seg(0.05); Input.action_release("esquivar"); var fugiu := j.estado == PlayerController.ESQUIVA and not r.fazendo; _aperta_livro(false); await _seg(0.7); d.append("a esquiva %s dele" % ("sai" if fugiu else "NÃO sai")); ok = ok and fazia and fugiu
	j.vida = 60.0; j.tinta.valor = 90.0; _aperta_livro(true); await _seg(0.5); fazia = r.fazendo; Input.action_press("esquivar"); await _seg(0.05); Input.action_release("esquivar"); parou = not r.fazendo; s = 0.0
	while j.vida <= 60.0 and s < 4.0: await _quadro(); s += 1.0 / 60.0
	_aperta_livro(false); await _seg(0.3); d.append("esquivou sem soltar o livro: %s e em %.2f s está com %.0f" % ["para" if parou else "NÃO parou", s, j.vida]); ok = ok and fazia and parou and is_equal_approx(j.vida, 88.0) and s < 2.6
	j.vida = 60.0; j.tinta.valor = 12.0; _aperta_livro(true); await _seg(0.5); fazia = r.fazendo; _aperta_livro(false); await _seg(0.1); d.append("sem tinta: %s" % ("nada" if not fazia and not liv.aberto else "DEU ALGO")); ok = ok and not fazia and not liv.aberto and is_equal_approx(j.vida, 60.0)
	j.vida = 100.0; j.tinta.valor = 90.0; _aperta_livro(true); await _seg(0.4); abriu = liv.aberto; _aperta_livro(false); await _seg(0.1); ok = ok and abriu and liv.aberto; liv.fecha(); d.append("inteiro, segurar %s o livro" % ("abre" if abriu else "NÃO abre")); await _seg(0.4)
	_nota(ok, "retoque", "; ".join(d))
	if pasta != "":
		for l: float in [1.0, -1.0]:
			j.aparece(base, l); j.vida = 40.0; j.tinta.valor = 90.0; await _seg(0.5); _aperta_livro(true); var k := 0; var antes := 0.0
			for q: float in [0.32, 0.52, 0.72, 0.88, 1.02, 1.25]:
				await _seg(q - antes); antes = q; if q > 1.0: _aperta_livro(false)
				await _foto("retoque_%s_%d" % ["d" if l > 0 else "e", k]); k += 1
			await _seg(0.6)
	Game.dados.ensinos = ens; j.vida = Game.dados.vida_max; await _limpa()

# ---------------------------------------------------------------- traços: três papiros, um fica
## Fica com estes traços e mais nenhum.
func _com(l: Array) -> void: Game.dados.tracos = l; c.tracos.aplica(); c.tracos.estouros = 0

## Três golpes seguidos; devolve [[instante, golpe, vida que tirou], ...].
func _tres(e: InkEnemy, espera := 1.6) -> Array:
	var l: Array = []; var antes := e.vida; var s := 0.0; var k := 0; var chega := false
	while s < 1.5 + espera:
		chega = chega or (j.arma._n == 2 and j.arma.estado in [MindWeapon.TRACA, MindWeapon.GOLPE]); if not chega and k % 14 == 0: Input.action_press("atacar")
		elif k % 14 == 3 or chega: Input.action_release("atacar")
		k += 1; await _quadro(); s += 1.0 / 60.0; j.inv = 1.0; if is_instance_valid(e) and e.vida < antes - 0.01: l.append([snappedf(s, 0.01), snappedf(antes - e.vida, 0.1)]); antes = e.vida
	Input.action_release("atacar"); return l

func _t_tracos() -> void:
	var tr := c.tracos; var meus: Array = Game.dados.tracos; var ens: Array = Game.dados.ensinos; var pags: Array = Game.dados.paginas; var sorte: int = Game.dados.sorte
	# a oferta: nunca três da mesma etiqueta, nada que ele ainda não possa usar, e um que combine a partir da segunda
	var ruins := 0; var combinam := 0; var segundas := 0; var vistos := {}; var iguais := 0
	for s in 600:
		Game.dados.sorte = s + 1; Game.dados.tracos = []; Game.dados.paginas = []; Game.dados.ensinos = [] if s % 2 == 0 else ["retoque"]
		for vez in 3:
			if vez == 1: Game.dados.paginas = ["onca"]
			var l := InkTraits.sorteia(); var et := {}; if l != InkTraits.sorteia(): iguais += 1
			for id in l:
				et[InkTraits.ficha(id).etiquetas[0]] = true; vistos[id] = true; if InkTraits.tem(id) or not InkTraits.pode_vir(id): ruins += 1
			if l.size() != 3 or et.size() < 2 or l[0] == l[1] or l[1] == l[2] or l[0] == l[2]: ruins += 1
			if vez > 0: segundas += 1; combinam += int(l.any(func(q: String) -> bool: return InkTraits.combina(q)))
			Game.dados.tracos.append(l[(s + vez) % 3])
	Game.dados.sorte = sorte; Game.dados.ensinos = ens; Game.dados.paginas = pags; _nota(ruins == 0 and iguais == 0 and vistos.size() == 9 and combinam >= segundas * 0.98, "traços, a oferta", "1800 ofertas: %d ruins, %d que mudaram ao repetir, %d dos 9 apareceram, %d%% das segundas e terceiras têm um que combina" % [ruins, iguais, vistos.size(), combinam * 100 / segundas])
	# Corte que Volta
	await _limpa(); _com([]); var e := await _boneco("golem", 2.6); e.firme = 1.0; var l0 := await _tres(e); await _limpa(); _com(["corte_que_volta"]); e = await _boneco("golem", 2.6); e.firme = 1.0; var l1 := await _tres(e)
	var atraso := float(l1[3][0]) - float(l1[2][0]) if l1.size() == 4 else -1.0; _nota(l0.size() == 3 and l1.size() == 4 and atraso > 0.42 and atraso < 0.72 and l1[3][1] >= 15.0, "Corte que Volta", "sem ele %s; com ele %s: volta %.2f s depois" % [l0, l1, atraso])
	# Ponta Molhada, sozinha e com uma lâmina
	var n5: Array = []
	for com: Array in [["ponta_molhada"], ["ponta_molhada", "corte_que_volta"]]:
		await _limpa(); _com(com); e = await _boneco("golem", 2.4); e.firme = 1.0; var golpes := 0; while tr.estouros == 0 and golpes < 12: tr.t += 1.0; c.acerta(e, 10.0, 2.0, e.centro(), j.centro(), false, "corte1"); golpes += 1; await _seg(0.1)
		var v := e.vida; await _seg(0.4); n5.append([golpes, snappedf(v - e.vida, 1.0)])
	await _limpa(); _com(["ponta_molhada"]); e = await _boneco("golem", 2.4); c.acerta(e, 10.0, 2.0, e.centro(), j.centro(), false, "corte1"); await _seg(0.3); var tinha := tr.manchas(e); await _seg(float(InkTraits.livro.manchas.dura) + 0.4); _nota(n5[0][0] == 5 and n5[1][0] == 4 and n5[0][1] == 26.0 and tinha == 1 and tr.manchas(e) == 0, "Ponta Molhada", "estoura no golpe %d (−%.0f de vida); com uma lâmina, no %d; sem sujar de novo, a mancha seca" % [n5[0][0], n5[0][1], n5[1][0]])
	# Espelho
	await _limpa(); _com(["espelho"]); e = await _boneco("mancha_viva", 2.6); var v0 := e.vida; j.inv = 0.0; Input.action_press("defender"); await _seg(0.1); var q := j.recebe(5.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.1); Input.action_release("defender"); await _seg(0.4); var lev := v0 - e.vida; _com(["espelho", "ponta_molhada"]); await _seg(0.6); j.inv = 0.0; e.global_position = Vector3(base.x + 2.4, base.y, 0); e.vel = Vector3.ZERO; Input.action_press("defender"); await _seg(0.1); j.recebe(5.0, j.centro() + Vector3(1, 0, 0)); await _seg(0.1); Input.action_release("defender"); await _seg(0.2)
	_nota(q == "aparou" and absf(lev - 18.0) < 0.5 and tr.manchas(e) == 2, "Espelho", "%s: a onda tirou %.0f de quem estava a 2,6 m; com uma mancha, suja %d" % [q, lev, tr.manchas(e)])
	# Rascunho
	await _limpa(); _com(["rascunho", "garra_funda"]); inv.livre_de_custo = true; inv.descanso.comeca("golem", 40.0); inv.descanso.comeca("onca", 12.0); e = await _boneco("mancha_viva", 1.6); v0 = e.vida; await _evento("esquivar"); await _seg(0.05); j.recebe(12.0, e.centro()); await _seg(0.4); var cedo := v0 - e.vida; e.global_position = Vector3(base.x + 1.0, base.y, 0.0); e.vel = Vector3.ZERO; await _seg(1.0)
	_nota(cedo == 0.0 and absf(v0 - e.vida - 20.0) < 0.5 and tr.manchas(e) == 2 and inv.descanso.pronto("golem") and not inv.descanso.pronto("onca"), "Rascunho", "estoura depois da esquiva: −%.0f de vida, %d manchas; com uma invocação, a página que mais ia demorar secou: %s" % [v0 - e.vida, tr.manchas(e), inv.descanso.pronto("golem")])
	# Garra Funda
	await _limpa(); _com(["garra_funda"]); e = await _boneco("golem", 3.0); var d1 := [0.0, 0.0]; for k in 2: v0 = e.vida; tr.t += 1.0; c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), true, "onca"); d1[k] = v0 - e.vida; await _seg(0.3)
	_nota(is_equal_approx(d1[0] * 2.0, d1[1]) and tr.manchas(e) == 2, "Garra Funda", "a onça tira %.0f do limpo e %.0f do manchado; manchas: %d" % [d1[0], d1[1], tr.manchas(e)])
	# Tinta Fiel
	await _limpa(); _com([]); inv.livre_de_custo = false; var tempos: Array = []; var volta: Array = []
	for com: Array in [[], ["tinta_fiel"]]:
		await _limpa(); _com(com); j.tinta.valor = 60.0; inv.invoca("espada"); var s := 0.0; while inv.ativa("espada") == null and s < 3.0: await _quadro(); s += 1.0 / 60.0
		s = 0.0; j.tinta.valor = 20.0; while inv.ativa("espada") != null and s < 30.0: j.tinta.valor = 20.0; await _quadro(); s += 1.0 / 60.0
		await _seg(0.1); tempos.append(snappedf(s, 0.1)); volta.append(snappedf(j.tinta.valor - 20.0, 0.1))
	var fe := SummonManager.ficha("espada"); _nota(absf(tempos[1] / tempos[0] - 1.4) < 0.05 and volta[1] - volta[0] > fe.custo * 0.5 - 2.0, "Tinta Fiel", "a espada fica %.1f s em vez de %.1f s e devolve %.0f de tinta (custa %.0f)" % [tempos[1], tempos[0], volta[1] - volta[0], fe.custo])
	# Passo de Nanquim
	await _limpa(); var alto: Array = []
	for com: Array in [[], ["passo_de_nanquim"], ["passo_de_nanquim", "ponta_molhada"]]:
		await _limpa(); _com(com); e = await _boneco("mancha_viva", 0.6); e.global_position.x = base.x; var topo := 0.0; Input.action_press("pular")
		for k in 90:
			if k == 14 or k == 34: Input.action_release("pular")
			if k == 24: Input.action_press("pular")
			await _quadro(); topo = maxf(topo, j.global_position.y - base.y); e.vel = Vector3.ZERO; if k > 24 and alto.size() == 2: v0 = maxf(v0, 0.0)
		alto.append([snappedf(topo, 0.01), tr.manchas(e)])
	_nota(alto[1][0] > alto[0][0] + 0.8 and alto[1][1] == 0 and alto[2][1] >= 1, "Passo de Nanquim", "pulo simples %.2f m, com o segundo %.2f m; com uma mancha, a poça suja quem está embaixo: %d" % [alto[0][0], alto[1][0], alto[2][1]])
	# Vento da Página
	var chega: Array = []
	for com: Array in [[], ["vento_da_pagina", "espelho"]]:
		await _limpa(); _com(com); e = await _boneco("olho", 6.0); e.vel = Vector3.ZERO; v0 = e.vida; Input.action_press("pular"); await _seg(0.25); Input.action_release("pular"); await _evento("atacar"); await _seg(0.10); var inv0 := j.inv; await _seg(0.5); chega.append([snappedf(j.global_position.x - base.x, 0.1), v0 - e.vida, inv0 > 0.2]); await _seg(0.5)
	_nota(chega[1][0] > chega[0][0] + 2.0 and chega[1][1] > 0.0 and chega[1][2] and not chega[0][2], "Vento da Página", "o golpe no ar o leva a %.1f m (sem ele, %.1f m) e tira %.0f de vida; com uma defesa, ninguém o fere no caminho: %s" % [chega[1][0], chega[0][0], chega[1][1], chega[1][2]])
	# Contorno Vivo
	var ret: Array = []
	for com: Array in [[], ["contorno_vivo"], ["contorno_vivo", "corte_que_volta"]]:
		await _limpa(); _com(com); j.vida = 50.0; j.tinta.valor = 90.0; var x0 := j.global_position.x; _aperta_livro(true); Input.action_press("direita"); var s := 0.0; while j.vida <= 50.0 and s < 3.0: await _quadro(); s += 1.0 / 60.0
		Input.action_release("direita"); var gasto := 90.0 - j.tinta.valor; _aperta_livro(false); await _seg(0.2); e = await _boneco("golem", 3.0); v0 = e.vida; c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), false, "corte1"); ret.append([snappedf(j.global_position.x - x0, 0.1), snappedf(gasto, 1.0), v0 - e.vida])
	_nota(ret[0][0] < 1.6 and ret[1][0] > 3.0 and ret[1][1] < ret[0][1] * 0.62 and is_equal_approx(ret[2][2], ret[1][2] * 1.5), "Contorno Vivo", "retocando ele anda %.1f m (sem ele, %.1f) e gasta %.0f (sem ele, %.0f); com uma lâmina, o golpe seguinte tira %.0f em vez de %.0f" % [ret[1][0], ret[0][0], ret[1][1], ret[0][1], ret[2][2], ret[1][2]])
	if pasta != "": await _fotos_dos_tracos()
	_com(meus); await _limpa()

func _real(s: float) -> void: await get_tree().create_timer(s, true, false, true).timeout

func _fotos_dos_tracos() -> void:
	var esc := Game.hud.escolha; var auto := Game.auto; Game.auto = false; var ofertas: Array = [[["corte_que_volta", "ponta_molhada", "espelho"], []], [["passo_de_nanquim", "garra_funda", "contorno_vivo"], ["ponta_molhada"]], [["vento_da_pagina", "tinta_fiel", "rascunho"], ["ponta_molhada", "garra_funda"]]]
	for k in 3:
		await _limpa(); _com(ofertas[k][1]); var l: Array[String] = []; l.assign(ofertas[k][0]); Game.cena = true; Game.muda_tempo(0.06); esc.oferece(l, ["Três jeitos de riscar. Eu só consigo guardar um.", "Ela deixou mais do que a imagem. Escolha o que fica.", "Barro guarda marca de dedo. Qual delas é a sua?"][k])
		if k == 0: await _real(0.42); await _foto("oferta_0_abre"); await _real(1.1)
		else: await _real(1.6)
		esc._marca(k, true); await _real(0.4); await _foto("oferta_%d" % k); esc._pega(k); await _real(0.12); await _foto("oferta_%d_carimbo" % k); await _real(0.16); await _foto("oferta_%d_apaga" % k); await _real(1.8); Game.muda_tempo(1.0); Game.cena = false; _com(ofertas[k][1] + [l[k]]); await _seg(0.4); await _foto("oferta_%d_selo" % k)
	Game.auto = auto; Game.dados.tracos = ["ponta_molhada", "garra_funda", "rascunho"]
	for k in 2: Game.hud.livro.abre(); Game.hud.livro._muda_aba(3); Game.hud.livro._tr = [0, 5][k]; Game.hud.livro._monta(); await _real(0.6); await _foto("livro_tracos_%d" % k); Game.hud.livro.fecha(); await _real(0.4)
	# cada um agindo
	await _limpa(); _com(["corte_que_volta", "ponta_molhada"]); var e := await _boneco("mancha_viva", 2.2); var viu := 0; var s := 0.0; var k0 := 0; var chega := false; var t0 := -1.0
	while s < 4.0 and viu < 5:
		chega = chega or (j.arma._n == 2 and j.arma.estado in [MindWeapon.TRACA, MindWeapon.GOLPE]); if not chega and k0 % 14 == 0: Input.action_press("atacar")
		elif k0 % 14 == 3 or chega: Input.action_release("atacar")
		k0 += 1; await _quadro(); s += 1.0 / 60.0; j.inv = 1.0; if chega and t0 < 0.0: t0 = s
		if t0 >= 0.0 and s - t0 > [0.40, 0.58, 0.74, 0.82, 0.92][viu]: await _foto("eco_%d" % viu); viu += 1
	await _limpa(); _com(["ponta_molhada"]); e = await _boneco("mancha_viva", 1.8)
	for n in 5: c.traco.quebra(); c.tracos.t += 1.0; c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), false, "corte1"); await _seg(0.30); if n in [1, 3]: await _foto("manchas_%d" % (n + 1))
	await _limpa(); e = await _boneco("mancha_viva", 1.8); for n in 5: c.tracos.t += 1.0; c.tracos.mancha(e, 1, "x")
	await _seg(0.14); await _foto("manchas_estouro_0"); await _seg(0.10); await _foto("manchas_estouro_1")
	await _limpa(); _com(["espelho", "ponta_molhada"]); e = await _boneco("mancha_viva", 2.0); var e2 := await _boneco("mancha_viva", -2.2); j.inv = 0.0; Input.action_press("defender"); await _seg(0.1); j.recebe(5.0, j.centro() + Vector3(1, 0, 0)); Input.action_release("defender"); await _seg(0.08); await _foto("espelho_0"); await _seg(0.12); await _foto("espelho_1")
	await _limpa(); _com(["rascunho"]); e = await _boneco("mancha_viva", 1.6); await _evento("esquivar"); await _seg(0.05); j.recebe(8.0, e.centro()); await _seg(0.75); await _foto("rascunho_0"); await _seg(0.16); await _foto("rascunho_1"); await _seg(0.10); await _foto("rascunho_2")
	await _limpa(); _com(["passo_de_nanquim", "ponta_molhada"]); e = await _boneco("mancha_viva", 0.8); Input.action_press("pular"); await _seg(0.24); Input.action_release("pular"); await _seg(0.1); Input.action_press("pular"); await _seg(0.07); await _foto("passo_0"); await _seg(0.12); await _foto("passo_1"); Input.action_release("pular"); await _seg(0.14); await _foto("passo_2"); await _seg(1.0)
	await _limpa(); _com(["vento_da_pagina"]); e = await _boneco("olho", 6.0); e.vel = Vector3.ZERO; Input.action_press("pular"); await _seg(0.25); Input.action_release("pular"); await _evento("atacar"); await _seg(0.04); await _foto("vento_0"); await _seg(0.08); await _foto("vento_1"); await _seg(0.12); await _foto("vento_2"); await _seg(0.8)
	await _limpa(); _com(["garra_funda"]); e = await _boneco("golem", 3.4); inv.livre_de_custo = true; inv.invoca("onca"); s = 0.0; while c.tracos.manchas(e) < 2 and s < 6.0: await _quadro(); s += 1.0 / 60.0
	await _seg(0.1); await _foto("garra_0"); inv.livre_de_custo = false

# ---------------------------------------------------------------- fraquezas: o golpe que cada um teme e o que ele aguenta
func _t_fraquezas() -> void:
	var fr := c.fraquezas; _pesa(true); _com([]); var d: Array[String] = []; var ok := true
	for tipo: String in ["mancha_viva", "olho", "golem", "caco"]:                              # todos os golpes da tabela, um a um
		await _limpa(); var e := await _boneco(tipo, 3.0); var l := {}
		for g: String in ["corte1", "corte2", "giro", "estocada", "volta", "guiada", "devolvido", "especial", "onca", "espada", "defensor", "golem", "mancha_viva", "olho"]:
			var v := e.vida; var n0 := fr.cheios - fr.arranhoes; c.acerta(e, 10.0, 0.5, e.centro(), j.centro(), true, g); var q := (v - e.vida) / 10.0; var marcou := fr.cheios - fr.arranhoes - n0
			l[g] = snappedf(q, 0.1); ok = ok and is_equal_approx(q, Weakness.vale(Weakness.quanto(tipo, g))) and marcou == Weakness.quanto(tipo, g); e.vel = Vector3.ZERO; await _seg(0.05)
		var mais := l.keys().filter(func(g: String) -> bool: return l[g] > 1.0); var menos := l.keys().filter(func(g: String) -> bool: return l[g] < 1.0); d.append("%s teme %s e aguenta %s" % [tipo, mais, menos]); ok = ok and not mais.is_empty() and not menos.is_empty()
	_nota(ok, "fraquezas, a tabela", "; ".join(d)); await _limpa(); d.clear()
	var m := await _boneco("mancha_viva", 1.8); var a := await _tres(m, 0.5); await _limpa(); var g1 := await _boneco("golem", 3.2); var b := await _tres(g1, 0.5); var va: Array = a.map(func(x: Array) -> float: return x[1]); var vb: Array = b.map(func(x: Array) -> float: return x[1])
	d.append("os três golpes tiram %s da Mancha e %s do Golem" % [va, vb]); ok = va == [16.0, 16.0, 14.0] and vb == [7.0, 7.0, 32.0]
	await _limpa(); var o := await _boneco("olho", 3.4); o.vida = 60.0; j.inv = 0.0; Input.action_press("defender"); await _seg(0.4); var orbe := c.atira(o.centro() + Vector3(-0.8, 0, 0), j.centro(), 9.0, 7.0, o); var s := 0.0
	while o.vida >= 60.0 and s < 4.0: await _quadro(); s += 1.0 / 60.0
	Input.action_release("defender"); d.append("o tiro devolvido tira %.0f do Olho" % (60.0 - o.vida)); ok = ok and o.vida < 60.0 and (60.0 - o.vida) > 15.0
	var cartas := Game.hud.cartas; await _limpa(); inv.descanso.zera(); j.tinta.valor = 100.0; o = await _boneco("olho", 5.0); await _seg(0.4); var acesas := range(4).filter(func(k: int) -> bool: return cartas[k]._serve).map(func(k: int) -> String: return cartas[k].pagina); await _limpa(); await _seg(0.4)
	var apagou := not cartas.any(func(q: PageCard) -> bool: return q._serve); d.append("com um Olho por perto brilham as cartas %s; sem ninguém, nenhuma: %s" % [acesas, apagou]); ok = ok and "onca" in acesas and "defensor" not in acesas and "golem" not in acesas and apagou
	var k := c.cria("caco", Vector3(base.x + 2.0, base.y, 0.0), {"arena": arena}); await _seg(1.0); var venceu := [false]; var f := func(e: InkEnemy) -> void: venceu[0] = venceu[0] or e.tipo == "caco"
	c.venceu.connect(f); for q in 12: if is_instance_valid(k) and k.vivo(): c.acerta(k, 10.0, 1.0, k.centro(), j.centro(), true, "espada"); await _seg(0.1)
	await _seg(1.2); c.venceu.disconnect(f); d.append("o caco cai e some: %s" % (venceu[0] and not is_instance_valid(k))); ok = ok and venceu[0] and not is_instance_valid(k)
	_nota(ok, "fraquezas, na luta", "; ".join(d)); await _limpa()
	if pasta != "": await _fotos_das_fraquezas()
	_pesa(false); await _limpa()

func _fotos_das_fraquezas() -> void:
	for q: Array in [["mancha_viva", 1.8, 0, "corte_na_mancha"], ["mancha_viva", 1.8, 2, "ponta_na_mancha"], ["golem", 3.2, 0, "corte_no_golem"], ["golem", 3.2, 2, "ponta_no_golem"], ["caco", 2.2, 0, "corte_no_caco"], ["caco", 2.2, 2, "ponta_no_caco"]]:
		await _limpa(); c.fraquezas._falou.clear(); var e := await _boneco(q[0], q[1]); var v := e.vida; var n := 0; var k := 0; var s := 0.0
		while n <= int(q[2]) and s < 4.0:
			if k % 14 == 0: Input.action_press("atacar")
			elif k % 14 == 3: Input.action_release("atacar")
			k += 1; await _quadro(); s += 1.0 / 60.0; j.inv = 1.0
			if e.vida < v - 0.1: v = e.vida; n += 1; if n <= int(q[2]): c.fraquezas._falou.clear()
		Input.action_release("atacar"); for f in 3: await _seg([0.02, 0.06, 0.10][f]); await _foto("%s_%d" % [q[3], f])
	await _limpa(); c.fraquezas._falou.clear(); inv.descanso.zera(); j.tinta.valor = 100.0; var o := await _boneco("olho", 3.6); await _seg(0.5); await _foto("carta_brilha"); inv.livre_de_custo = true; inv.invoca("onca"); var v0 := o.vida; var t := 0.0
	while o.vida >= v0 and t < 6.0: await _quadro(); t += 1.0 / 60.0
	await _seg(0.05); await _foto("onca_no_olho"); inv.livre_de_custo = false; await _limpa()
	var liv := Game.hud.livro; var pag: Array = Game.dados.paginas; Game.dados.imagens = {"mancha_viva": 4, "olho": 2}
	for k in 6: Game.dados.paginas = pag.filter(func(p: String) -> bool: return p not in ["mancha_viva", "olho"]) if k in [4, 5] else pag; liv.abre(); liv._i = k; liv._monta(); await _real(0.5); await _foto("livro_%s" % BookScreen.ORDEM[k]); liv.fecha(); await _real(0.3)
	Game.dados.paginas = pag

# ---------------------------------------------------------------- 3. a pincelada de antes da arma
## Vasos e caixotes de mentira em volta dele: [peça, x a partir da base, z, giro, escala, altura].
func _arruma(itens: Array) -> Breakables:
	var l := itens.map(func(q: Array) -> Array: var n: Array = q.duplicate(); n[1] = float(n[1]) + base.x; return n); Game.dados.quebrados = []; var b := Breakables.new(); Game.nivel.add_child(b); b.poe(l, Game.nivel); b.lista = b.lista.filter(func(d: Dictionary) -> bool: return str(d.id).begins_with("b")); c.coisas = b; return b

func _t_pincelada() -> void:
	var a := j.arma.arma; var coisas := c.coisas; j.arma.arma = null; var ok: bool = j.ag == j.pincel; var r: Array[String] = ["sem arma, bate com o pincel: %s" % ok]; var tempo := 0.0
	var longe := 0.0
	for x: float in [1.0, 1.5, 2.0, 2.4, 2.8, 3.4]:                                             # até onde a mão chega, contando o passo que ele dá
		var b := _arruma([["vaso", x, 0.0, 0, 1.0]]); j.aparece(base, 1.0); await _seg(0.7); await _evento("atacar"); var s := 0.0
		while b.lista[0].vivo and s < 0.6: await _quadro(); s += 1.0 / 60.0
		if not b.lista[0].vivo: longe = x; tempo = maxf(tempo, s)
		await _seg(0.5); b.queue_free()
	r.append("quebra um vaso até a %.1f m, em até %.2f s" % [longe, tempo]); ok = ok and longe >= 2.0 and longe <= 3.0 and tempo < 0.45
	var b2 := _arruma([["vaso", -1.3, 0.3, 0, 1.0]]); j.aparece(base, 1.0); await _seg(0.7); await _evento("atacar"); await _seg(0.6); r.append("vira para o vaso de trás: %s" % (not b2.lista[0].vivo)); ok = ok and not b2.lista[0].vivo; b2.queue_free(); c.coisas = null
	var e := await _boneco("mancha_viva", 1.8); e.vel = Vector3.ZERO; var vida := e.vida; var n := j.pincel.golpes
	for i in 120:
		j.inv = 1.0; await _quadro(); if i % 10 == 0: Input.action_press("atacar")
		elif i % 10 == 4: Input.action_release("atacar")
	Input.action_release("atacar"); n = j.pincel.golpes - n; var fere := vida - e.vida; r.append("em 2 s, %d pinceladas tiram %.0f; o traço vivo não reclama: %s" % [n, fere, not c.traco.ligado()]); ok = ok and n >= 5 and n <= 9 and fere >= 18.0 and fere <= 60.0 and not c.traco.ligado()
	c.coisas = coisas; j.arma.arma = a; ok = ok and j.ag == j.arma; r.append("com a lança, volta a ser a lança: %s" % (j.ag == j.arma)); _nota(ok, "pincelada", "; ".join(r)); await _limpa()
	if pasta != "":
		j.arma.arma = null; var b := _arruma([["vaso", 1.6, 0.0, 0, 1.0]]); await _seg(0.8); await _evento("atacar")
		for i in 6: await _foto("pincelada_%d" % i); for k in 3: await _quadro()
		await _seg(0.1); await _evento("atacar"); for i in 5: await _foto("pincelada_%d" % (6 + i)); for k in 3: await _quadro()
		b.queue_free(); c.coisas = coisas; j.arma.arma = a; await _limpa()

# ---------------------------------------------------------------- 4. vasos, barris e caixotes
func _t_quebra() -> void:
	var coisas := c.coisas; var r: Array[String] = []; var ok := true; var nos := 0; Game.dados.quebras = 0; Game.dados.douradas = 0; var chance: float = Game.ajuste.potes.chance; Game.ajuste.potes.chance = 0.0
	for t: String in Breakables.TIPOS:
		var b := _arruma([[t, 1.5, 0.0, 0, 1.0]]); j.aparece(base, 1.0); await _seg(0.8); var soltas := c.gotas._est.count(ColorDrops.SOLTA); await _evento("atacar"); var s := 0.0; var cacos := 0
		while s < 0.8: await _quadro(); s += 1.0 / 60.0; cacos = maxi(cacos, b._voando.size())
		var quebrou: bool = not b.lista[0].vivo; var limpo: bool = b.lista[0].cs == null or b.lista[0].cs.disabled; await _seg(1.4); nos = b.get_child_count(); r.append("%s: %d cacos" % [t, cacos]); ok = ok and quebrou and limpo and cacos >= 6 and b._voando.is_empty(); b.queue_free()
	var pilha := _arruma([["caixote", 1.45, 0.0, 0, 1.0], ["caixote", 2.4, 0.0, 0, 1.0], ["caixote", 1.9, 0.0, 10, 0.92, 0.9]]); j.aparece(base, 1.0); await _seg(0.8)
	while pilha.lista[1].vivo and nos < 400: await _evento("atacar"); await _seg(0.2); nos += 1
	await _seg(1.0); r.append("o de cima da pilha cai e quebra: %s" % (not pilha.lista[2].vivo)); ok = ok and not pilha.lista[2].vivo; pilha.queue_free()
	var pes: Array[String] = []
	for q: Array in [[0.1, -1.7], [1.0, -1.3], [-1.1, 0.8], [2.0, 0.0], [0.7, 1.4], [-0.2, -1.0]]:          # com a lança na mão, um toque quebra o que está aos pés dele
		var b := _arruma([["vaso", q[0], q[1], 0, 1.0]]); j.aparece(base, 1.0); await _seg(0.6); await _evento("atacar"); await _seg(0.7); if b.lista[0].vivo: pes.append(str(q)); ok = false
		b.queue_free()
	r.append("aos pés dele: %s" % ("todos com um toque" if pes.is_empty() else "falhou em " + ", ".join(pes)))
	var bomba := _arruma([["vaso", 1.0, 0.0, 0, 1.0], ["barril", -1.4, 0.4, 0, 1.0]]); c.golpe_em(j.global_position + Vector3(1.0, 0.3, 0), 0.8, 0.0, j.global_position); await _seg(0.3); r.append("golpe de monstro também quebra: %s" % (not bomba.lista[0].vivo)); ok = ok and not bomba.lista[0].vivo and bomba.lista[1].vivo; bomba.queue_free()
	Game.dados.quebras = 0; Game.dados.douradas = 0; var maximo: float = Game.dados.tinta_max; var quando := 0; var ja := c.gotas._ouro.count(1); var doze := _arruma(range(14).map(func(k: int) -> Array: return ["vaso", -3.5 + k * 0.5, -1.6, 0, 0.8]))
	for k in 14: doze.quebra(doze.lista[k], j.global_position); await _seg(0.2); if quando == 0 and c.gotas._ouro.count(1) > ja: quando = k + 1
	await _seg(3.0); r.append("sem sorte nenhuma, a dourada sai no %dº e a tinta máxima vai de %.0f a %.0f" % [quando, maximo, Game.dados.tinta_max]); ok = ok and quando == int(Game.ajuste.potes.garantido) and Game.dados.tinta_max == maximo + float(Game.ajuste.gotas.dourada) and j.tinta.maximo == Game.dados.tinta_max
	doze.refaz(); r.append("quebrados continuam quebrados: %s" % (doze.inteiros(-1e9, 1e9) == 0)); ok = ok and doze.inteiros(-1e9, 1e9) == 0; doze.queue_free(); c.coisas = coisas; Game.ajuste.potes.chance = chance; Game.dados.quebrados = []; _nota(ok, "vasos e caixotes", "; ".join(r)); await _limpa()
	if pasta != "":
		for t: String in Breakables.TIPOS:
			var b := _arruma([[t, 1.7, 0.0, 0, 1.0], ["vaso", 2.9, -0.6, 0, 1.1]]); j.aparece(base, 1.0); await _seg(0.8); await _foto("quebra_%s_0" % t); await _evento("atacar"); while b.lista[0].vivo: await _quadro()
			for i in 6: await _foto("quebra_%s_%d" % [t, i + 1]); for k in 5: await _quadro()
			await _seg(1.0); b.queue_free()
		c.gotas.solta(j.centro() + Vector3(1.6, 0, 0), 1, true); c.gotas.solta(j.centro() + Vector3(1.6, 0, 0), 5); await _seg(0.35); await _foto("gotas_soltas"); await _seg(0.5); await _foto("gotas_vem"); await _seg(0.6); await _foto("gotas_ouro"); c.coisas = coisas; await _limpa()

# ---------------------------------------------------------------- 5. gotas de cor e capim
func _t_gotas() -> void:
	var velhas := c.gotas; var g := ColorDrops.new(); Game.nivel.add_child(g); Game.dados.gotas = []; g.poe([{"id": 90, "n": 7, "de": [base.x + 1.6, 0.8, 0.0], "ate": [base.x + 5.2, 0.8, 0.0]}, {"id": 91, "n": 5, "de": [base.x - 3.0, 0.9, 0.0], "ate": [base.x - 1.4, 0.9, 0.0], "arco": 1.5}]); c.gotas = g
	var notas: Array[int] = []; var ouve := func(n: int, _o: bool) -> void: notas.append(n)
	g.pegou.connect(ouve); j.aparece(base, 1.0); await _seg(0.6); j.tinta.valor = 10.0; var antes := j.tinta.valor; Input.action_press("direita"); await _seg(0.95); Input.action_release("direita"); await _seg(0.8)
	var ganho := j.tinta.valor - antes; var ok: bool = notas == [0, 1, 2, 3, 4, 5, 6] and ganho >= 7 * float(Game.ajuste.gotas.tinta) + float(Game.ajuste.gotas.tinta_grupo) - 0.5 and Game.dados.gotas.size() == 7; var r: Array[String] = ["fila de 7 andando: notas %s, +%.0f de tinta" % [notas, ganho]]
	g.refaz(); r.append("as apanhadas não voltam: %d de 12 ainda lá" % g._est.count(ColorDrops.PARADA)); ok = ok and g._est.count(ColorDrops.PARADA) == 5
	g.solta(base + Vector3(3, 0.5, 0), 60); r.append("no máximo %d soltas" % g._est.count(ColorDrops.SOLTA)); ok = ok and g._est.count(ColorDrops.SOLTA) == ColorDrops.SOLTAS; await _seg(18.5); r.append("esquecidas somem: %d no ar" % (g._est.count(ColorDrops.SOLTA) + g._est.count(ColorDrops.VEM))); ok = ok and g._est.count(ColorDrops.SOLTA) + g._est.count(ColorDrops.VEM) == 0
	g.pegou.disconnect(ouve); g.queue_free(); c.gotas = velhas; Game.dados.gotas = []; var k := c.capim; var i := -1; var cheias := 0
	for q: int in k._cel: cheias += k._cel[q].size()
	for q: int in k._cel: if not k._cel[q].is_empty(): i = k._cel[q][0]; break
	var o := k._onde[i]; var alto := k.corta(o + Vector3(-0.5, 2.2, 0), o + Vector3(0.5, 2.2, 0), 0.2); var baixo := k.corta(o + Vector3(-0.5, 0.4, 0), o + Vector3(0.5, 0.4, 0), 0.2); r.append("capim: %d tufos ao alcance; golpe por cima corta %d, rente corta %d" % [cheias, alto, baixo]); ok = ok and cheias > 200 and alto == 0 and baixo > 0
	_nota(ok, "gotas e capim", "; ".join(r)); await _limpa()

# ---------------------------------------------------------------- 6. respingos
func _t_respingos() -> void:
	var a := j.arma.arma; j.arma.arma = null; var r: Array[String] = []; var ok := true
	for n: int in [3, 5]:                                                                       # quem nunca lutou, só com o pincel e sem se defender
		await _limpa(); j.vida = Game.dados.vida_max; var juntos := 0; var s := 0.0; var golpes := j.pincel.golpes; var antes := c.gotas._est.count(ColorDrops.SOLTA)
		for k in n: c.cria("respingo", Vector3(base.x + [3.0, -3.0, 4.0, -4.0, 5.0][k], base.y, [0.0, 0.8, -1.0, -0.6, 0.6][k]), {"arena": arena, "nasce_t": 0.2 * k})
		while c.vivos() > 0 and s < 40.0:
			await _quadro(); s += 1.0 / 60.0; var e := c.alvo_de(j.global_position, j.lado, 20.0); juntos = maxi(juntos, c.inimigos.filter(func(q: InkEnemy) -> bool: return q.estado in ["arma", "bote"]).size())
			if e == null: continue
			var d := e.global_position - j.global_position; for q in ["direita", "esquerda"]: Input.action_release(q)
			if absf(d.x) > 1.5: Input.action_press("direita" if d.x > 0.0 else "esquerda")
			elif int(s * 60.0) % 16 == 0: Input.action_press("atacar")
			if int(s * 60.0) % 16 == 5: Input.action_release("atacar")
		for q in ["direita", "esquerda", "atacar"]: Input.action_release(q)
		var perdeu: float = Game.dados.vida_max - j.vida; r.append("%d deles: %.0f s, %d pinceladas, %.0f de vida perdida, no máximo %d no bote juntos" % [n, s, j.pincel.golpes - golpes, perdeu, juntos]); ok = ok and s < 25.0 and perdeu < 30.0 and juntos <= SplatEnemy.JUNTOS
	j.arma.arma = a; _nota(ok, "respingos", "; ".join(r)); await _limpa()
	if pasta != "":
		j.arma.arma = null
		for k in 5: c.cria("respingo", Vector3(base.x + [1.8, -1.6, 3.0, -2.8, 4.0][k], base.y, [0.0, 0.5, -1.0, -0.6, 0.6][k]), {"arena": arena})
		await _seg(0.35); await _foto("respingos_0"); await _seg(0.8); await _foto("respingos_1"); await _seg(0.4); await _foto("respingos_2")
		for k in 6: await _evento("atacar"); await _seg(0.12); await _foto("respingos_%d" % (3 + k)); await _seg(0.22)
		j.arma.arma = a; await _limpa()

# ---------------------------------------------------------------- 7. lacunas: o que ele pinta pelo caminho
## Oferece o botão, aceita e espera a peça existir. Devolve o texto que apareceu.
func _pinta(id: String) -> String:
	var g: PaintGap = Game.nivel.lacunas[id]; var s := 0.0
	while Game.hud.oferta == "" and s < 2.0: await _quadro(); s += 1.0 / 60.0
	var o := Game.hud.oferta; if o == "" or g.feita: return "sem convite"
	await _evento("usar"); s = 0.0
	while (not g.feita or Game.cena) and s < 14.0: await _quadro(); s += 1.0 / 60.0
	return o if g.feita else "não pintou"

## Corre e pula até `x`; se esbarrar em um degrau do chão, pula de novo. Devolve quanto ele ficou acima do caminho.
func _salta(x: float, z: float, de := 0.0) -> float:
	var l := "direita" if x > j.global_position.x else "esquerda"; var s := 0.0; var no_ar := 1.0; var pulos := 0; Input.action_press(l)
	while s < 5.0:
		await _quadro(); s += 1.0 / 60.0; no_ar += 1.0 / 60.0; var p := j.global_position; for q in ["frente", "fundo"]: Input.action_release(q)
		if absf(p.z - z) > 0.3: Input.action_press("frente" if p.z < z else "fundo")
		var perto := absf(p.x - x) < 0.45
		if (j.is_on_floor() or pulos == 0) and no_ar > 0.35 and (absf(p.x - x) < absf(de) and pulos == 0 or pulos in [1, 2] and not perto and absf(j.velocity.x) < 0.5): pulos += 1; no_ar = 0.0; Input.action_press("pular")
		elif no_ar > 0.3: Input.action_release("pular")
		if perto: Input.action_release(l)
		else: Input.action_press(l)
		if perto and pulos > 0 and j.is_on_floor() and no_ar > 0.4: break
	for q in ["direita", "esquerda", "frente", "fundo", "pular"]: Input.action_release(q)
	await _seg(0.15); return j.global_position.y - Game.nivel.altura(j.global_position.x)

func _t_fechaduras() -> void:
	var m := Game.missoes; var h := Game.hud; if m.fechaduras().is_empty(): print("  fechaduras: nenhuma nesta fase"); return
	var antes := Game.dados; Game.dados = Game.dados.duplicate(true); var d := Game.dados; d.paginas = ["espada"]; d.atalhos = ["espada"]; for k in ["fechaduras", "vistas", "encontros"]: d[k] = []
	d.imagens = {}; d.niveis = {}; d.penas = 0; d.ensinos = Game.ajuste.ensina.keys(); var r: Array[String] = []; var f := await _na_fechadura("cipo_azul")
	# o desenho que falta: sem nome, com nome, com nível; anotada uma vez só
	var a := h._falta_tx; await _evento("usar"); await _seg(0.2); var quieto := not Game.cena and h.oferta == ""; await _foto("baus_falta"); d.encontros.append("onca"); await _seg(0.2); var b := h._falta_tx; f.nivel = 2; d.paginas.append("onca"); await _seg(0.2); var e := h._falta_tx; f.nivel = 1; await _seg(0.2); var abre := h.oferta; await _foto("baus_abrir"); m.em_luta = true; await _seg(0.2); var na_luta := h.oferta + h._falta_tx; m.em_luta = false
	await _na_fechadura("rabisco_mata", 1.4); await _na_fechadura("cipo_azul"); _nota(a == "Falta: ???" and quieto and b == "Falta: Onça de Tinta" and e == "Falta: Onça de Tinta em Tinta Viva" and abre == "Abrir" and na_luta == "" and d.vistas == ["cipo_azul", "rabisco_mata"], "Fechaduras, o convite", "%s | %s | %s | %s | na luta: '%s' | anotadas %s" % [a, b, e, abre, na_luta, d.vistas])
	# a página que chega lembra o que ficou para trás
	d.paginas.erase("onca"); m._lembrete = ""; Game.ganha_pagina("onca"); var l := m._lembrete; m._lembrete = ""; _nota("Baú na casa azul" in l, "Fechaduras, o lembrete", l)
	# os prêmios
	var v0: float = d.vida_max; var t0: float = d.tinta_max; var ali := j.global_position + Vector3(0, 1, 0); await m._da_premio("gota", ali); await m._da_premio("coracao", ali); await m._da_premio("pena", ali); r = ["tinta %d para %d" % [t0, d.tinta_max], "vida %d para %d" % [v0, d.vida_max], "níveis %s, penas %d" % [d.niveis, d.penas]]
	_nota(d.tinta_max == t0 + 10 and d.vida_max == v0 + 10 and d.niveis == {"onca": 2} and d.penas == 0 and not h.livro.aberto and not Game.menu, "Baús, os prêmios", "; ".join(r))
	# abrir de verdade, com o jogador pulando a cena no começo: quem escolhe o prêmio é ele
	Game.auto = false; var s := 0.0; _evento("usar"); await _seg(1.2); h.pula_cena()
	while not h._escolhendo and s < 14.0: await _quadro(); s += 1.0 / 60.0
	await _seg(1.4); var livre := not h.pressa and not Game.auto and h._escolhendo and Engine.time_scale == 1.0; await _foto("baus_escolha"); m.rito.sozinho = true; await _evento("direita"); await _seg(0.4); await _foto("baus_escolha_2"); await _evento("atacar"); await _real(0.7); await _foto("baus_pinta"); s = 0.0
	while not (h.livro.aberto and h.livro._pena) and s < 12.0: await _quadro(); s += 1.0 / 60.0
	await _real(0.6); await _foto("baus_pena"); var no_livro := h.livro.aberto and h.livro._pena; _aperta_livro(true); await _real(0.1); _aperta_livro(false); await _seg(1.4); _nota(livre and no_livro and d.penas == 1 and not h.livro.aberto and not Game.cena and f.feita and "cipo_azul" in d.fechaduras and "cipo_azul" not in d.vistas, "Baú aberto de verdade", "pulou a cena e mesmo assim escolheu: %s; a pena abriu o livro: %s; guardou: %d pena" % [livre, no_livro, d.penas])
	# a pena guardada, usada pelo livro
	h.livro.abre(); await _real(0.4); await _foto("baus_livro"); h.livro._escolhe(BookScreen.ORDEM.find("onca")); await _real(0.1); var pouco := not Game.pode_subir("onca") and Game.pode_subir("espada"); d.penas = 2; h.livro._monta(); for q: Array in h.livro._areas.duplicate(): if q[0] == h.livro._dir and (q[1] as Rect2).position.x > 380.0 and (q[1] as Rect2).position.y < 40.0: (q[2] as Callable).call(); break
	await _real(0.2); var modo: bool = h.livro._pena; await _foto("baus_pena_2"); h.livro._termina(); s = 0.0; await _real(0.7); await _foto("baus_termina_0"); h.folha.dedo._so = 9.0; await _real(0.9); await _foto("baus_termina_1")
	while h.folha.visible and s < 12.0: await _quadro(); s += 1.0 / 60.0; if absf(s - 1.0) < 0.009: await _foto("baus_termina_2")
	await _real(0.4); await _foto("baus_livro_3"); _nota(pouco and modo and d.niveis == {"onca": 3} and d.penas == 0 and h.livro.aberto, "A pena guardada", "com 1 pena a Obra-prima não vem, com 2 vem: %s; o livro volta a abrir: %s" % [d.niveis, h.livro.aberto]); h.livro._muda_aba(4); await _real(0.2); await _foto("baus_lacres"); h.livro.fecha(); await _real(0.3); Game.auto = true; m.rito.sozinho = true
	# o jogo salvo, novo e antigo
	var velho := d.duplicate(true); for k in ["fechaduras", "vistas", "niveis", "penas", "encontros", "livre"]: velho.erase(k)
	SaveManager.salva(d); var n := SaveManager.carrega(Game.NOVO); SaveManager.salva(velho); var q2 := SaveManager.carrega(Game.NOVO); Game.dados = n; var grau := Game.grau("onca"); Game.dados = q2; var g2 := Game.grau("onca"); SaveManager.apaga(); _nota(n.fechaduras == d.fechaduras and n.vistas == d.vistas and grau == 3 and n.penas == 0 and q2.fechaduras == [] and q2.niveis == {} and g2 == 1 and q2.paginas == d.paginas, "Jogo salvo", "novo: onça no nível %d; antigo, sem essas chaves: nível %d e %d páginas" % [grau, g2, q2.paginas.size()])
	Game.dados = antes; Game.mudou.emit(); j.limite = arena; j.aparece(base, 1.0); await _seg(0.5)

## Põe o Sakray na frente de uma fechadura.
func _na_fechadura(id: String, dx := -1.5) -> Node3D: var f: Node3D = Game.missoes.fechaduras()[id]; var x := f.global_position.x + dx; j.limite = Vector2(-999, 999); j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0.0), 1.0); await _seg(0.5); return f

func _t_lacunas() -> void:
	var m := Game.missoes; var r: Array[String] = []; var ok := true; var lim := j.limite; j.limite = Vector2(-29, 200); m.rito.sozinho = true; var auto := Game.auto; Game.auto = true; var d := Game.dados; d.lacunas = []; d.gotas = []; c.gotas.refaz(); m.em_luta = false; Game.cam.luta = {}; Game.cam.limites = Vector2(-25, 196)
	# a escada da vila e o caminho por cima do abismo
	for l: Array in [["vila", 27.4, ["degrau_vila_1", "degrau_vila_2"], 1], ["serra", 119.0, ["degrau_serra_1", "degrau_serra_2", "degrau_serra_3"], 2]]:
		var ouro := int(d.douradas); var alturas: Array[String] = []; j.aparece(Vector3(l[1], Game.nivel.altura(l[1]) + 0.05, -1.2), 1.0); Game.cam.salta(); await _seg(0.4)
		for id: String in l[2]:
			var g: PaintGap = Game.nivel.lacunas[id]; var s := 0.0
			while absf(g.global_position.x - j.global_position.x) > 3.9 and s < 3.0: Input.action_press("direita"); await _quadro(); s += 1.0 / 60.0
			Input.action_release("direita"); await _seg(0.2); var o := await _pinta(id); await _foto("lacuna_%s_pintada" % id)
			if o != "Pintar": alturas.append("%s: %s" % [id, o]); ok = false; continue
			var h := await _salta(g.global_position.x, g.global_position.z, 2.8); alturas.append("%.1f" % h); ok = ok and h > float(g.d.y) - 0.45; await _foto("lacuna_%s_em_cima" % id)
		if l[0] == "vila": await _salta(37.0, -1.9, 2.4)
		else: await _salta(132.4, -1.2, 2.3)
		await _seg(1.4); r.append("%s: subiu %s m, %d dourada(s)" % [l[0], " / ".join(alturas), int(d.douradas) - ouro]); ok = ok and int(d.douradas) - ouro == l[3]
	# a lanterna da mata
	var vmax: float = d.vida_max; j.aparece(Vector3(68.0, Game.nivel.altura(68.0) + 0.05, 0.0), 1.0); j.vida = 20.0; await _seg(0.4); var o := await _pinta("lanterna_mata"); r.append("lanterna: %s, vida máxima +%d, vida %d de %d" % [o, int(d.vida_max - vmax), int(j.vida), int(d.vida_max)]); ok = ok and d.vida_max - vmax == 5.0 and j.vida >= d.vida_max - 0.5; await _foto("lacuna_mata")
	# as do pátio, no meio da luta com o golem
	j.aparece(Vector3(174.6, Game.nivel.altura(174.6) + 0.05, 0.0), 1.0); await _seg(0.4); r.append("no pátio, sem luta: %s" % ("convida" if Game.hud.oferta != "" else "não convida")); m._arena(Vector2(168, 198.5), 13.0); var e := c.cria("golem", Vector3(180.0, Game.nivel.altura(180.0), 0.0), {"arena": Vector2(168, 198.5)}) as GolemBoss; m.chefe_e = e; while e.estado == "nasce": await _quadro()
	while e.estado not in ["anda", "esmaga", "varre"]: await _quadro()
	var antes := e.estado; j.vida = 50.0; await _evento("usar"); await _seg(0.3); var parado := e.t; await _seg(0.6); var parou := is_equal_approx(e.t, parado); await _foto("lacuna_patio_meio"); var g: PaintGap = Game.nivel.lacunas.lanterna_patio_1; var s := 0.0
	while (not g.feita or Game.cena) and s < 14.0: await _quadro(); s += 1.0 / 60.0
	var preso := e.estado; var seg := 0.0; await _foto("lacuna_patio_luz"); while e.estado == "luz" and seg < 9.0: await _quadro(); seg += 1.0 / 60.0
	r.append("golem em %s: %s enquanto se pinta, depois %s por %.1f s; vida 50 -> %d" % [antes, "parado" if parou else "ANDANDO", preso, seg, int(j.vida)]); ok = ok and parou and preso == "luz" and seg > 2.0 and j.vida >= 79.0
	m._apaga_acesas(); await _seg(0.2); var v: PaintGap = Game.nivel.lacunas.lanterna_patio_1; r.append("recomeçou a luta: %s" % ("apagada de novo" if not v.feita and "lanterna_patio_1" not in d.lacunas else "SEGUE ACESA")); ok = ok and not v.feita
	_nota(ok, "lacunas", "; ".join(r)); await _limpa(); m.chefe_e = null; m.em_luta = false; Game.auto = auto; m.rito.sozinho = false; j.limite = lim; j.aparece(base, 1.0); Game.cam.salta(); await _seg(0.3)
