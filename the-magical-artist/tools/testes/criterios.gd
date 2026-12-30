extends Node
## Mede, dentro do jogo, os critérios da seção 18 do GDD (o dragão não existe na Parte 1).
## godot --headless --path . --fixed-fps 60 -- --robo --criterios --missao=8
## Com tela, fotografa a página virando volume (--fotos=pasta) e conta o que a placa de vídeo desenha.

const TODAS := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho"]
var j: PlayerController
var c: CombatManager
var inv: SummonManager
var base := Vector3.ZERO
var falhas := 0
var arena := Vector2.ZERO

func _ready() -> void: process_mode = Node.PROCESS_MODE_ALWAYS; _roda()

func _quadro() -> void: await get_tree().physics_frame
func _seg(s: float) -> void: for i in int(s * 60.0): await _quadro()
func _evento(a: String) -> void: for v in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e); await _quadro(); await _quadro()

func _nota(ok: bool, nome: String, medida: String) -> void:
	if not ok: falhas += 1
	print("%s  %s: %s" % ["PASSA " if ok else "FALHA ", nome, medida])

func _limpa() -> void:
	for a in ["direita", "esquerda", "atacar", "defender", "pular", "esquivar"]: Input.action_release(a)
	c.limpa(); inv.limpa(); inv.descanso.zera(); await _seg(1.6); j.vida = 100.0; j.tinta.valor = j.tinta.maximo; j.inv = 0.0; j.aparece(base, 1.0); await _seg(0.4)

func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; inv = Game.invocacoes; Game.dados.paginas = TODAS.duplicate(); Game.dados.atalhos = TODAS.slice(0, 4); Game.dados.especial = true; Game.mudou.emit(); base = j.global_position; arena = Vector2(base.x - 7.0, base.x + 7.0); j.limite = arena; await _seg(1.0)
	if DisplayServer.get_name() != "headless":
		if Game.valor("fotos") != "": await _retratos()
		await _desenho(); get_tree().quit(0); return
	await _escolhe(); await _duracao(); await _onca(); await _escudo(); await _responde(); await _peso()
	print("CRITERIOS: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

## 1. Selecionar uma página e invocar sem confusão.
func _escolhe() -> void:
	await _limpa(); await _evento("livro"); await _seg(0.5); var l := Game.hud.livro; var abriu := l.aberto; var antes := l.escolhida(); var tentou := 0
	while l.escolhida() != "golem" and tentou < 8: await _evento("direita"); tentou += 1
	var escolheu := l.escolhida() == "golem"; await _evento("usar"); await _seg(1.4); var chamou := inv.ativa("golem") != null and not l.aberto
	_nota(abriu and escolheu and chamou, "página pelo livro", "abriu em %s, chegou ao golem em %d toques, em cena: %s" % [antes, tentou, chamou])
	Input.action_press("pagina_1"); await _seg(0.1); Input.action_release("pagina_1"); await _seg(1.2); var um := inv.ativa("onca") != null; var n := inv.ativos.size(); inv.pede(0); await _seg(0.4); _nota(um and inv.ativos.size() == n and inv.impede("onca") == "ativa", "página pelo atalho", "onça em cena com um toque; pedir de novo não duplica (%d em cena)" % n)

## 7. As invocações somem ao fim da duração.
func _duracao() -> void:
	for p: String in TODAS:
		await _limpa(); inv.livre_de_custo = true; inv.invoca(p); var t := 0.0
		while inv.ativa(p) == null and t < 3.0: await _quadro(); t += 1.0 / 60.0
		var s := inv.ativa(p); var d: float = SummonManager.ficha(p).duracao; t = 0.0
		while inv.ativa(p) != null and t < d + 4.0: await _quadro(); t += 1.0 / 60.0
		await _seg(2.0); _nota(absf(t - d) < 0.9 and not is_instance_valid(s), "duração de " + p, "%.1f s em cena, ficha pede %.1f s, saiu da memória: %s" % [t, d, not is_instance_valid(s)])
	inv.livre_de_custo = false

## 4. A onça encontra e ataca.
func _onca() -> void:
	var tempos: Array[float] = []; var perdeu := 0; var lugares := [["mancha_viva", 4.5, 0.0], ["mancha_viva", -4.5, 0.0], ["mancha_viva", 6.0, 1.6], ["mancha_viva", -6.0, -2.0], ["mancha_viva", 2.2, -1.5], ["mancha_viva", 5.5, -2.4], ["olho", 5.0, 0.0], ["olho", -5.0, -1.4]]
	for lugar: Array in lugares:
		await _limpa(); var e := c.cria(lugar[0], Vector3(base.x + lugar[1], base.y, lugar[2]), {"arena": arena}); await _seg(1.0); inv.descanso.zera(); inv.invoca("onca"); var t := 0.0
		while inv.ativa("onca") == null: await _quadro()
		var antes := e.vida
		while is_instance_valid(e) and e.vida >= antes and t < 9.0: await _quadro(); t += 1.0 / 60.0; j.inv = 1.0
		if t >= 9.0: perdeu += 1
		else: tempos.append(t)
	var maior := 0.0; for t in tempos: maior = maxf(maior, t)
	_nota(perdeu == 0 and maior < 3.5, "onça acha o alvo", "%d de %d posições, no chão e no ar, primeiro golpe em até %.1f s %s" % [tempos.size(), lugares.size(), maior, tempos.map(func(x: float) -> String: return "%.1f" % x)])
	await _limpa(); for x in [4.0, -4.0, 5.5]: c.cria("mancha_viva", Vector3(base.x + x, base.y, 0.0), {"arena": arena})
	await _seg(1.0); var l := c.inimigos.duplicate(); var venceu := [0]; var conta := func(_e: InkEnemy) -> void: venceu[0] += 1
	c.venceu.connect(conta); inv.invoca("onca"); var tt := 0.0; var feridos := {}
	while tt < 12.5:
		await _quadro(); tt += 1.0 / 60.0; j.inv = 1.0
		for i in l.size(): if not is_instance_valid(l[i]) or l[i].vida < l[i].vida_max: feridos[i] = true
	c.venceu.disconnect(conta); _nota(feridos.size() >= 2, "onça troca de alvo", "acertou %d de 3 monstros sem ajuda em uma invocação (%d vitórias, contando os pedaços que nascem deles)" % [feridos.size(), venceu[0]])

## 6. O escudo bloqueia sempre.
func _escudo() -> void:
	await _limpa(); var r := {}; Input.action_press("defender"); await _seg(0.6)
	for i in 20:
		var de := j.global_position + Vector3(2.0 if i % 2 == 0 else -2.0, 0.8, 0.0); j.inv = 0.0; j.tinta.valor = j.tinta.maximo; var q := j.recebe(10.0, de); r[q] = int(r.get(q, 0)) + 1; await _seg(0.25)
	_nota(not r.has("feriu") and not r.has("nada"), "guarda da arma", "20 golpes, dos dois lados: %s, vida %d" % [r, j.vida])
	r = {}; j.vida = 100.0
	for i in 16:
		var l := 1.0 if i % 2 == 0 else -1.0; var o := c.atira(j.global_position + Vector3(4.0 * l, 1.0, 0.0), j.centro(), 8.0, 8.0); var t := 0.0; j.inv = 0.0
		while is_instance_valid(o) and o.is_inside_tree() and t < 1.5: await _quadro(); t += 1.0 / 60.0
		var q := "feriu" if j.estado == PlayerController.DANO else "segurou"; r[q] = int(r.get(q, 0)) + 1; await _seg(0.2)
	Input.action_release("defender"); _nota(not r.has("feriu"), "guarda contra orbes", "16 orbes: %s, vida %d" % [r, j.vida])
	await _limpa(); inv.invoca("defensor"); await _seg(1.6); r = {}; var antes := j.vida
	var n := 0
	while inv.ativa("defensor") != null and n < 40: j.inv = 0.0; var q := j.recebe(12.0, j.global_position + Vector3(2.0 if n % 2 == 0 else -2.0, 0.8, 0.0)); r[q] = int(r.get(q, 0)) + 1; n += 1; await _seg(0.2)
	_nota(not r.has("feriu") and j.vida >= antes and n >= 8, "escudo do Defensor", "segurou %d golpes seguidos até a armadura se gastar: %s, vida %d de %d" % [n, r, j.vida, antes])

## 8. O Sakray responde com três invocações em cena.
func _responde() -> void:
	await _limpa(); inv.livre_de_custo = true; for p in ["onca", "golem", "espada"]: inv.invoca(p); await _seg(0.9)
	for x in [5.0, -5.0, 6.0]: c.cria("mancha_viva", Vector3(base.x + x, base.y, -1.5), {"arena": arena})
	await _seg(1.0); inv.livre_de_custo = false; var m := {}
	for a: Array in [["andar", "direita", func() -> bool: return j.velocity.x > 1.0], ["pular", "pular", func() -> bool: return j.velocity.y > 1.0], ["atacar", "atacar", func() -> bool: return not j.arma.parada()], ["defender", "defender", func() -> bool: return j.arma.guardando()], ["esquivar", "esquivar", func() -> bool: return j.estado == PlayerController.ESQUIVA]]:
		j.inv = 3.0; j.estado = PlayerController.LIVRE; await _seg(0.9); j.inv = 3.0; Input.action_press(a[1]); var n := 0
		while not (a[2] as Callable).call() and n < 60: await _quadro(); n += 1
		Input.action_release(a[1]); m[a[0]] = n; await _seg(0.5)
	var pior := 0; for k: String in m: pior = maxi(pior, m[k])
	_nota(pior <= 6 and inv.ativos.size() >= 2, "resposta com %d em cena" % inv.ativos.size(), "quadros até agir (60 por segundo): %s" % m)

## 9. Muita coisa ao mesmo tempo, e tudo sai da memória depois.
func _peso() -> void:
	await _limpa(); await _seg(6.0); var nos := get_tree().get_node_count(); var antes := _censo(); var livres := c.fx._livres.size(); inv.livre_de_custo = true         # respingos guardados para usar de novo não contam como sobra
	for p in ["onca", "golem", "olho"]: inv.invoca(p); await _seg(0.6)
	for i in 10: c.cria("mancha_viva" if i % 3 else "olho", Vector3(base.x - 6.0 + i * 1.3, base.y, -2.0 + (i % 4)), {"arena": arena})
	await _seg(0.5); j.brilho = 100.0; j.usa_especial(); var mais := 0; var t0 := Time.get_ticks_usec(); var l: Array[float] = []
	for i in 480: await _quadro(); j.inv = 1.0; mais = maxi(mais, get_tree().get_node_count()); var t1 := Time.get_ticks_usec(); l.append((t1 - t0) / 1000.0); t0 = t1
	var soma := 0.0; for v in l: soma += v
	l.sort(); inv.livre_de_custo = false; await _limpa(); await _seg(8.0); var guardados := c.fx._livres.size() - livres; var depois := get_tree().get_node_count() - guardados; var agora := _censo()
	_nota(soma / l.size() < 6.0 and depois - nos <= 12, "peso da luta cheia", "3 invocações, 10 monstros e o Portal das Luzes: %.1f ms por quadro sem o desenho (99%% abaixo de %.1f ms), %d nós no auge, %d antes, %d depois" % [soma / l.size(), l[int(l.size() * 0.99)], mais, nos, depois])
	for k: String in agora: if int(agora[k]) > int(antes.get(k, 0)): print("        ficou: %s +%d" % [k, int(agora[k]) - int(antes.get(k, 0))])

func _censo(n: Node = get_tree().root, d := {}) -> Dictionary:
	var s: Script = n.get_script(); var k := (s.resource_path.get_file() if s else n.get_class()) + " em " + (n.get_parent().name if n.get_parent() else &""); d[k] = int(d.get(k, 0)) + 1
	for f in n.get_children(): _censo(f, d)
	return d

## 9, com tela: quanto a placa de vídeo desenha por quadro, parado e na luta cheia.
func _desenho() -> void:
	await _limpa(); await _conta("sem luta"); inv.livre_de_custo = true
	for p in ["onca", "golem", "olho"]: inv.invoca(p); await _seg(0.6)
	for i in 10: c.cria("mancha_viva" if i % 3 else "olho", Vector3(base.x - 6.0 + i * 1.3, base.y, -2.0 + (i % 4)), {"arena": arena})
	await _seg(1.2); await _conta("3 invocações e 10 monstros"); j.brilho = 100.0; j.usa_especial(); await _seg(1.6); j.inv = 2.0; await _conta("e o Portal das Luzes"); inv.livre_de_custo = false

func _conta(nome: String) -> void:
	RenderingServer.render_loop_enabled = true; for i in 3: await RenderingServer.frame_post_draw
	print("DESENHO %-28s %4d chamadas, %4d mil triângulos, %4d MB de vídeo" % [nome, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME) / 1000.0, Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0]); RenderingServer.render_loop_enabled = false

## 2 e 3. A ilustração sai do papiro e ganha volume.
func _retratos() -> void:
	var pasta := Game.valor("fotos"); inv.livre_de_custo = true; DirAccess.make_dir_recursive_absolute(pasta)
	for p: String in ["onca", "golem", "defensor"]:
		await _limpa(); inv.livre_de_custo = true; inv.invoca(p); var t := 0.0
		for quando: float in [0.14, 0.34, 0.50, 0.64, 0.82, 1.5]:
			while t < quando - 0.034: await _quadro(); t += 1.0 / 60.0
			RenderingServer.render_loop_enabled = true; for i in 2: await RenderingServer.frame_post_draw; t += 1.0 / 60.0
			get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [pasta, p, roundi(quando * 100)]); RenderingServer.render_loop_enabled = false
