extends "res://tools/testes/diversao.gd"
## Confere a noite e os capítulos: a luz segura, o Olho que sopra, a defesa que recomeça, o Azul e a passagem de um capítulo para o outro.
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=2 --missao=1 --criterios=res://tools/testes/noite.gd [--so=luz,sopro,azul,defesa,capitulo]

const DA_NOITE := ["luz", "sopro", "azul", "escuro", "capitulo"]
var n: NightWatch

func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or not Game.missoes.noite.ativa: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; n = Game.missoes.noite; await _seg(1.0); Game.dados.ensinos = Game.ajuste.ensina.keys(); arena = Vector2(4.0, 26.0); _pesa(false)
	for i: String in (Game.valor("so").split(",") if Game.pedido("so") else PackedStringArray(DA_NOITE)): await _limpa(); await call("_t_" + i)
	print("NOITE: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

func _poe_ele(x: float) -> void: base = Vector3(x, Game.nivel.altura(x), 0); j.aparece(base, 1.0); await _seg(0.3)

func _t_luz() -> void:
	for id: String in n.lampadas(): n.poe(id, "apagada")
	await _seg(0.8); await _poe_ele(12.0); var e := await _boneco("mancha_viva", 2.0); await _seg(0.4); var v := e.vida; c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), false, "corte1"); var no_escuro := v - e.vida
	c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), false, "devolvido"); var orbe := v - e.vida; v = e.vida; n.poe("praca_2", "acesa"); await _seg(1.2); c.acerta(e, 10.0, 1.0, e.centro(), j.centro(), false, "corte1"); var na_luz := v - e.vida
	var t0 := e.t; e.muda("espera"); await _seg(1.0); var ritmo := e.t; _nota(no_escuro == 0.0 and orbe > 0.0 and na_luz > 0.0 and e.clara > 0.9 and ritmo < 0.8, "A luz segura", "no escuro tirou %.0f, orbe devolvido %.0f, na luz %.0f; o tempo dele corre a %.2f (era %.1f)" % [no_escuro, orbe, na_luz, ritmo, t0]); await _limpa()

func _t_sopro() -> void:
	n.poe("praca_2", "acesa"); await _poe_ele(9.0); Game.missoes.em_luta = true; j.limite = arena; var e := c.cria("olho", Vector3(19.0, base.y, 0), {"arena": arena}); var s := 0.0
	while n.lamp("praca_2").estado == "acesa" and s < 14.0: j.inv = 1.0; await _quadro(); s += 1.0 / 60.0
	var apagou: bool = n.lamp("praca_2").estado == "apagada"; await _limpa(); n.poe("praca_2", "acesa"); Game.missoes.em_luta = true; e = c.cria("olho", Vector3(19.0, base.y, 0), {"arena": arena}); s = 0.0
	while e.estado != "sopra" and s < 14.0: j.inv = 1.0; await _quadro(); s += 1.0 / 60.0
	await _seg(1.0); var claro := e.clara; e.vida = 500.0; e.vida_max = 500.0; c.acerta(e, 30.0, 6.0, e.centro(), j.centro(), false, "corte1"); await _seg(0.2); var parou := e.estado != "sopra"; await _seg(1.0)
	_nota(apagou and claro > 0.5 and parou and n.lamp("praca_2").estado == "acesa", "O Olho sopra", "sozinho apaga: %s; está na luz quando sopra: %.1f; um golpe interrompe: %s" % [apagou, claro, parou]); Game.missoes.em_luta = false; await _limpa()

func _t_azul() -> void:
	Game.dados.tinteiros = []; n.poe("praca_2", "quebrada"); await _poe_ele(13.2); await _seg(0.4); var sem := [n.convite(n.lamp("praca_2")), n.o_que_falta(n.lamp("praca_2"))]; Game.dados.tinteiros = ["azul"]; var seco := n.o_que_falta(n.lamp("praca_2"))
	Input.action_press("tinteiro"); await _seg(0.1); Input.action_release("tinteiro"); await _seg(0.8); var molhou := Game.molhado > 0.0; var pede := n.convite(n.lamp("praca_2")); await n.pinta(n.lamp("praca_2")); var l := n.lamp("praca_2"); await _seg(0.6)
	_nota(sem[0] == "" and sem[1] == Game.ajuste.noite.quebrada and seco == Game.ajuste.noite.seca and molhou and pede == "Refazer" and l.estado == "acesa" and l.de_azul and Game.molhado == 0.0 and not Game.cena, "O tinteiro Azul", "sem ele: %s; seco: %s; molhado: %s; depois: %s, de azul: %s" % [sem[1], seco, pede, l.estado, l.de_azul])

## Tudo apagado: a onda recomeça, com a luz que tinha, e o jogador inteiro.
func _t_escuro() -> void:
	for id: String in n.lampadas(): n.poe(id, "apagada")
	n.poe("praca_2", "acesa"); await _poe_ele(12.0); var antes := n.sem_luz; var fim := [false]; var p := {"arena": [4.0, 24.0], "postes": ["praca_2"], "seg": 9.0, "dura": 400.0, "ondas": [{"em": 0.4, "quem": [["respingo", 22.0, 0.3]]}]}; var roda := func() -> void: await n.defesa(p); fim[0] = true
	roda.call(); await _seg(1.5); n.lamp("praca_2").apaga(); var s := 0.0
	while n.sem_luz == antes and s < 16.0: j.inv = 1.0; await _quadro(); s += 1.0 / 60.0
	await _seg(2.5); var l := n.lamp("praca_2"); var voltou: bool = l.estado == "acesa" and j.estado == PlayerController.LIVRE; var t2 := 0.0
	while not fim[0] and t2 < 25.0:
		j.inv = 1.0; for e: InkEnemy in c.inimigos.duplicate(): if e.vivo() and e.estado != "nasce": c.acerta(e, 99.0, 1.0, e.centro(), j.centro(), true, "especial")
		await _quadro(); t2 += 1.0 / 60.0
	_nota(voltou and fim[0] and s > float(Game.ajuste.noite.folga) - 1.0, "Ficou tudo escuro", "recomeçou depois de %.1f s sem luz; de pé e com a lanterna acesa: %s; a defesa termina: %s" % [s, voltou, fim[0]])

## Do capítulo 1 terminado para o 2; um jogo salvo de antes dos capítulos também abre.
func _t_capitulo() -> void:
	var r: Array[String] = []; var ok := true; var guardado := Game.dados
	var velho := {"versao": 1, "dados": {"missao": 4, "passo": 0, "paginas": ["espada"], "rostos": {"menina": 1}, "tracos": ["ponta_molhada"]}}; var f := FileAccess.open(SaveManager.ARQUIVO, FileAccess.WRITE); f.store_string(JSON.stringify(velho)); f.close()
	var d := SaveManager.carrega(Game.NOVO); ok = ok and int(d.capitulo) == 1 and int(d.missao) == 4 and d.tinteiros == []; r.append("jogo antigo: capítulo %d, missão %d" % [d.capitulo, d.missao])
	var fim: Dictionary = guardado.duplicate(true)
	fim.capitulo = 1; fim.livre = true; fim.lacunas = ["ponte_vila"]; fim.fechaduras = ["cipo_azul"]; fim.niveis = {"onca": 2}; fim.vestigios = ["rio"]; fim.quebrados = ["b3"]; fim.marcas = {"x": 1}; var q := fim.duplicate(true); Chapters.avanca(q); SaveManager.salva(q); d = SaveManager.carrega(Game.NOVO)
	var iguais := ["paginas", "rostos", "tracos", "lacunas", "fechaduras", "niveis", "vestigios", "artefatos", "atalhos"].filter(func(k: String) -> bool: return JSON.stringify(d[k]) != JSON.stringify(fim[k]))
	ok = ok and int(d.capitulo) == 2 and int(d.missao) == 0 and not d.livre and iguais.is_empty() and d.quebrados.is_empty() and d.marcas.is_empty(); r.append("para o 2: capítulo %d, missão %d, livre %s, perdeu %s" % [d.capitulo, d.missao, d.livre, iguais]); Game.dados = guardado; _nota(ok, "Capítulos", "; ".join(r))
