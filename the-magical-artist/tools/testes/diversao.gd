extends "res://tools/testes/criterios.gd"
## Confere, um por um, os itens que deixam a luta gostosa (docs/DIVERSAO.md).
## godot --headless --path . --fixed-fps 60 -- --robo --criterios=res://tools/testes/diversao.gd --missao=8 [--so=combo,esquiva]
## Com tela e --fotos=pasta, fotografa cada um.

const ITENS := ["combo"]
var pasta := ""

func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; Game.dados.paginas = TODAS.duplicate(); Game.dados.atalhos = TODAS.slice(0, 4); Game.dados.especial = true; Game.dados.ensinos = Game.ajuste.ensina.keys(); Game.mudou.emit(); base = j.global_position; arena = Vector2(base.x - 7.0, base.x + 7.0); j.limite = arena; await _seg(1.0)
	pasta = Game.valor("fotos") if DisplayServer.get_name() != "headless" else ""; if pasta != "": DirAccess.make_dir_recursive_absolute(pasta)
	for i: String in (Game.valor("so").split(",") if Game.pedido("so") else PackedStringArray(ITENS)): await _limpa(); await call("_t_" + i)
	print("DIVERSAO: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

func _foto(nome: String) -> void:
	if pasta == "": return
	RenderingServer.render_loop_enabled = true; for i in 2: await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s.png" % [pasta, nome]); RenderingServer.render_loop_enabled = false

## Um monstro que não morre nem ataca, para apanhar à vontade.
func _boneco(tipo: String, x := 1.7, z := 0.0) -> InkEnemy:
	var e := c.cria(tipo, Vector3(base.x + x, base.y, z), {"arena": arena}); await _seg(1.1); e.vida_max = 99999.0; e.vida = 99999.0; e.segura = true; e.muda("espera"); return e

# ---------------------------------------------------------------- 1. Traço Vivo
func _t_combo() -> void:
	var t := c.traco; var r: Array[String] = []; t.quebra(); await _seg(0.2)
	for g in ["corte1", "corte2", "estocada"]: t.conta(g); await _seg(0.2)
	r.append("três golpes diferentes: x%d" % t.nivel); var ok := t.nivel == 2; t.quebra(); await _seg(0.3); var s := 0.0; var topo := 1
	for i in 60:                                                                          # só o mesmo golpe, sem parar
		t.conta("corte1"); topo = maxi(topo, t.nivel); await _seg(0.3); s += 0.3
		if not t.ligado() and i > 3: break
	r.append("o mesmo golpe sem parar: nunca passa de x%d e seca em %.1f s" % [topo, s]); ok = ok and topo <= 2 and s < 9.0; t.quebra(); await _seg(0.3); var n := 0; var l := ["corte1", "corte2", "estocada", "onca", "aparada", "giro", "espada", "guiada"]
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
	print("        ", medidas); _nota(medidas["só cortes"].begins_with("melhor x3") and medidas["cortes, pulo e onça"].begins_with("melhor x4"), "Traço Vivo, na luta", "só apertar atacar para no x3; misturar chega ao x4"); await _limpa()
	if pasta != "":
		var e := await _boneco("mancha_viva", 1.8)
		for k in 4:
			t.quebra(); await _seg(1.2); e.global_position = Vector3(base.x + 1.8, base.y, 0.0); j.aparece(base, 1.0); t.pontos = float(Game.ajuste.combo.niveis[k]); t._confere(); Input.action_press("atacar"); await _seg(0.12); Input.action_release("atacar"); await _seg(0.26); await _foto("combo_x%d" % (k + 1))
		t._cansou = 0.8; t.resta = 1.3; await _seg(0.3); await _foto("combo_varie"); await _limpa()
