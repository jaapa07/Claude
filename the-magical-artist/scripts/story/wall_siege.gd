extends StoryScene
## O cerco (capítulo 7, jogada): os monstros brotam aos poucos e vão para os portões. Portão caído se pinta de novo; dois no chão, ou um esquecido por muito tempo, e a leva recomeça.
## passo: {arena: [a, b], portoes: [1, 2, 3], levas: [{quem: [[tipo, portão ou 0, lado, z]], ritmo, sobra, voz: [quem, texto], remenda, noite: [k, seg], musica, nome}], max, vida, dano, folga, dist,
##   golem: portão em que o Golem fica, ensina: "ordem" ou "portao", avisos: [{quem, texto, caiu / leva / apanha}], intacta: [quem, texto], caiu: [quem, texto], objetivo, musica, depois}
## Em "quem", "rubro" é o Berserker (um só, e ele não nasce de novo se já entrou em cena).

const MAX := 6                                 # vivos ao mesmo tempo: o iPhone 13 não leva mais do que isso
var p := {}
var gs: Array[WallGate] = []
var arena := Vector2.ZERO
var leva := 0
var caidos := 0                                # quantas vezes um portão foi ao chão
var falhas := 0
var _fugindo := false
var ensinando := false                          # ele está aprendendo a mandar nas páginas
var rubro: InkEnemy
var _fila: Array = []
var _pausa := 0.0
var _chao_t := 0.0                             # segundos com um portão no chão
var _ditos := {}
var _tique := 0.0
var _n := 0

func _cena(passo: Dictionary) -> void:
	segura(); p = passo; arena = Vector2(p.arena[0], p.arena[1]); Game.folga = 0.0; var c := Game.combate
	for n: int in p.portoes: var g: WallGate = m.mundo.portoes["portao_%d" % n]; gs.append(g); g.arruma(p.get("vida", 100.0)); _sem_selo(g); g.caiu.connect(_caiu_um.bind(g))
	c.cerco = gs.duplicate(); c.cerco_dano = p.get("dano", 0.5); Game.invocacoes.maximo = SummonManager.MAX + int(p.has("golem")); m.cerco = self; hud.cerco.abre(gs); hud.poe_cerco()
	if p.has("golem"): _golem()
	m._arena(arena, p.get("dist", 13.4)); if p.has("objetivo"): hud.objetivo(p.objetivo)
	if p.has("ensina"): await _ensina(p.ensina)
	Sound.musica(p.get("musica", "cerco"), 0.8); var levas: Array = p.levas
	while m.is_inside_tree() and leva < levas.size():
		var perdeu := await _uma(levas[leva])
		if not m.is_inside_tree(): return
		if perdeu == "": leva += 1; continue
		falhas += 1; await _de_novo(perdeu, levas.size())
	_recolhe(true); c.cerco.clear(); m.cerco = null; hud.cerco.fecha(); hud.chefe(null); if j.estado == PlayerController.VENCIDO: j.levanta()
	while m._pintando and m.is_inside_tree(): await m.get_tree().process_frame
	Game.dados.marcas.erase(m._chave_da_luta()); _seca(); Game.combate.limpa_orbes(); Game.invocacoes.maximo = SummonManager.MAX
	for g in gs:
		g.caiu.disconnect(_caiu_um.bind(g))
		if g.caido and g.numero != int(p.get("deixa", 0)): g.levanta()
		elif g.caido: g.d.historia = true                                                       # a história manda pintar este
		_sem_selo(g)
	for a: SummonAI in Game.invocacoes.ativos: if not a.fica: a.ordena("comigo")
	m._fim_arena(p); var f: Array = p.get("intacta" if caidos == 0 else "caiu", []); if not f.is_empty(): hud.voz.ja(f[0], f[1])
	if caidos == 0: hud.palavras.diz("Nenhum portão caiu!", j.centro() + Vector3(0, 1.2, 0.4), Color("ffd873"), 52); Sound.toca("premio"); j.brilho = 100.0 if Game.dados.especial else j.brilho; Game.combate.gotas.solta(j.global_position + Vector3(0, 1.6, 0.4), 6)
	j.cura(30.0); await espera(0.8)

func _sem_selo(g: WallGate) -> void: if not p.get("selo", true): g.apaga_selo()

## Segura desde já o que pode aparecer no meio da luta: nada vai ao disco com os monstros em cena.
static var _seguro: Array = []
static func segura() -> void:
	if not _seguro.is_empty(): return
	for t: String in ["respingo", "mancha_viva", "olho", "caco", "breu", "uivo", "imitador", "golem"]: _pega(CombatManager.TIPOS[t]); _pega("res://data/enemies/%s.tres" % t); _pega("res://assets/creatures/%s.glb" % t); _pega("res://assets/creatures/%s_cor.png" % t)
	for f: String in SummonManager.IA.values(): _pega(f)
	for k: String in Game.dados.paginas: _pega("res://assets/creatures/%s.glb" % k); _pega("res://assets/creatures/%s_cor.png" % k); _pega("res://assets/parchment/%s.png" % k); SummonManager.ficha(k)
	for k: String in Cast.todos(): var r := Cast.retrato(k); if r: _seguro.append(r)
	for t: String in ["combate", "noite_luta", "chefe", "exploracao", "triste", "cerco"]: _pega("res://audio/musica/%s.ogg" % t)
	for t: String in ["res://scripts/enemy_ai/calligrapher_enemy.gd", "res://scripts/enemy_ai/rage_pool.gd", "res://data/enemies/caligrafo.tres", "res://assets/creatures/caligrafo.glb", "res://assets/creatures/caligrafo_cor.png", "res://assets/creatures/raiva/poca.gdshader"]: _pega(t)
	for t: String in ["res://assets/characters/festa/festeira.glb", "res://assets/characters/festa/festeira_mapa.png", "res://assets/characters/festa/mascaras.glb", "res://assets/environments/mascaras.webp", "res://assets/environments/pecas/lanterna_mao.glb", "res://assets/environments/pecas/lanterna_papel.glb"]: _pega(t)                    # o corpo e a máscara do Imitador, e a Lanterna
	PaintRitual.linhas("golem")
static func _pega(a: String) -> void: if ResourceLoader.exists(a): _seguro.append(load(a))

func _golem() -> void: var g: WallGate = m.mundo.portoes["portao_%d" % int(p.golem)]; Game.invocacoes.planta("golem", Vector3(g.global_position.x + 2.6, 0, -1.4), g)

# ---------------------------------------------------------------- uma leva
func _uma(l: Dictionary) -> String:
	_fila = (l.quem as Array).duplicate(); _pausa = 0.4; _chao_t = 0.0; rubro = null; if l.has("voz"): hud.voz.ja(l.voz[0], l.voz[1])
	if l.has("noite"): m.noite.anoitece(l.noite[0], l.noite[1])
	if l.has("musica"): Sound.musica(l.musica, 1.2)
	if l.has("nome") and not _ditos.has(l.nome): _ditos[l.nome] = true; hud.lugar(l.nome, l.get("linha", ""))
	while m.is_inside_tree():
		await m.get_tree().process_frame
		if m._pintando or m.get_tree().paused or not m.is_inside_tree(): continue
		var dt := m.get_process_delta_time(); _pausa -= dt; var vivos := Game.combate.vivos()
		if not _fila.is_empty() and _pausa <= 0.0 and vivos < mini(int(p.get("max", MAX)), MAX): _solta(_fila.pop_front()); _pausa = float(l.get("ritmo", 1.6)); vivos = Game.combate.vivos()
		_pocas(dt); _avisa(); _recolhe()
		var no_chao := gs.filter(func(g: WallGate) -> bool: return g.caido).size()
		if no_chao == 0: _chao_t = 0.0
		else: _chao_t += dt * no_chao
		if no_chao >= 2 or _chao_t > float(p.get("folga", 20.0)) * (1.0 + 0.25 * falhas): return "portao"
		if j.estado == PlayerController.VENCIDO: return "vida"
		if l.has("foge") and rubro and is_instance_valid(rubro) and rubro.vivo() and rubro.vida < rubro.vida_max * float(l.foge): await _foge(l); break
		if _fila.is_empty() and vivos <= int(l.get("sobra", 0)) and (rubro == null or not is_instance_valid(rubro) or not rubro.vivo()): break
	hud.chefe(null)
	for g in gs: g.remenda(float(l.get("remenda", 0.35)))
	await espera(float(l.get("respira", 1.2))); return ""

func _solta(q: Array) -> void:
	var tipo: String = q[0]; var g: WallGate = null; var lado: float = q[2] if q.size() > 2 else 1.0; var z: float = q[3] if q.size() > 3 else randf_range(-1.4, 1.6)
	if int(q[1]) > 0:
		for h in gs: if h.numero == int(q[1]): g = h
		if g and g.caido: g = _outro(g)
	if tipo == "rubro":                                                             # já entrou em cena (red_debut)
		for e in Game.combate.inimigos: if e.tipo == "caligrafo" and e.vivo(): e.arena = arena; e.meta = g; _e_rubro(e, q); return
	var x := (g.global_position.x if g else j.global_position.x) + lado * (8.6 if g else 7.0); if x < arena.x + 1.0 or x > arena.y - 1.0: x -= lado * 15.0
	var op := {"arena": arena, "nasce_t": 0.1}; var vermelho := tipo == "rubro"; if vermelho: tipo = "caligrafo"
	if g: op["meta"] = g; op["meta_dx"] = [-1.5, 0.9, -0.3, 1.7, 0.2][_n % 5]
	_n += 1; x = clampf(x, arena.x + 1.0, arena.y - 1.0); var e := Game.combate.cria(tipo, Vector3(x, chao(x), z), op)
	if falhas > 0: e.vida_max *= maxf(1.0 - 0.14 * falhas, 0.58); e.vida = e.vida_max
	if vermelho: _e_rubro(e, q)

func _e_rubro(e: InkEnemy, q: Array) -> void: rubro = e; e.vida_max *= float(q[4]) if q.size() > 4 else 1.0; e.vida = e.vida_max; hud.chefe(e); Sound.musica("chefe", 0.8)

## Ferido, ele não cai: urra, derruba o portão e se desfaz no próprio risco, para voltar pior.
func _foge(l: Dictionary) -> void:
	var e := rubro; hud.chefe(null); e.alvejavel = false; e.rendido = true; e.vel = Vector3.ZERO
	for q: InkEnemy in Game.combate.inimigos.duplicate(): if q != e: q.recebe(9999.0, Vector3.ZERO, 0.0)
	_fugindo = true; m.entra_cena(); e.set("espera_cena", true); var g := gs[0]; var a := e.global_position; cam.cena(a + Vector3(0, 2.0, 9.6), a.lerp(g.global_position, 0.4) + Vector3(0, 1.4, 0), 0.6, 44.0); e.call("faz", "investida"); await espera(1.0); e.call("faz", "cima"); await espera(1.0); g.cai(); cam.treme(1.2); await espera(1.1); Sound.toca("puxa_ar", 0.0, 0.5)
	anima(func(u: float) -> void: if is_instance_valid(e): e.param("risca", 1.0 - u), 0.0, 1.0, 0.8); await espera(0.9); Game.combate.tira(e); if is_instance_valid(e): e.queue_free()
	var f: Array = l.get("fugiu", []); await falas(f); await m.sai_cena(0.6); _fugindo = false

## Um golem vencido é chefe em outros capítulos e fica no chão; aqui ele se desfaz, para não atravancar o portão.
func _recolhe(todos := false) -> void:
	for n: Node in m.get_tree().get_nodes_in_group("libertos"):                              # quem estava dentro do Imitador entra pela portinha
		if n.get("_vai") or not todos and float(n.get("t")) < 4.5: continue
		n.call("vai_embora"); Game.combate.fx.clarao((n as Node3D).global_position + Vector3(0, 0.8, 0.3), 1.8, 0.5, 0.7, 1.0)
		if p.has("solto") and not _ditos.has("solto"): _ditos["solto"] = true; hud.voz.fala(p.solto[0], p.solto[1])
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.tipo != "golem" or not e.rendido or e.t < 1.6: continue
		Game.combate.fx.respingo(e.centro(), Vector3.UP, 5.0, 26, InkFx.SOMBRA, 0.2, 0.9); Sound.toca("desfaz", -4.0, 0.7); Game.combate.tira(e); if is_instance_valid(e): e.queue_free()

func _outro(g: WallGate) -> WallGate:
	var melhor: WallGate = null
	for h in gs: if not h.caido and (melhor == null or absf(h.global_position.x - g.global_position.x) < absf(melhor.global_position.x - g.global_position.x)): melhor = h
	return melhor

func _caiu_um(g: WallGate) -> void:
	caidos += 1; if not _fugindo: hud.voz.ja("guardiao", "Caiu o portão %s! Pinte ele de novo!" % ["da esquerda", "do meio", "da direita"][g.numero - 1])
	for a: SummonAI in Game.invocacoes.ativos: if a.portao == g and not a.fica: a.ordena("comigo")

## A tinta vermelha queima a madeira; a azul conserta.
func _pocas(dt: float) -> void:
	_tique -= dt; if _tique > 0.0: return
	_tique = 0.5
	for q: Node3D in _todas_pocas():
		for g in gs:
			if absf(q.global_position.x - g.global_position.x) > 3.4 or g.caido: continue
			if q.call("arde"): g.apanha(1.6, q.global_position)
			elif q.get("azul"): g.remenda(0.012)

func _todas_pocas() -> Array: return (load("res://scripts/enemy_ai/rage_pool.gd") as GDScript).get("todas").filter(func(q: Variant) -> bool: return is_instance_valid(q))
func _seca() -> void: for q: Node in _todas_pocas().duplicate(): q.call("seca")

func _avisa() -> void:
	for a: Dictionary in p.get("avisos", []):
		if _ditos.has(a.texto): continue
		var vale := true
		if a.has("caiu"): vale = caidos >= int(a.caiu)
		if a.has("leva"): vale = vale and leva >= int(a.leva)
		if a.has("apanha"): vale = vale and gs.any(func(g: WallGate) -> bool: return g.fracao() < float(a.apanha))
		if a.has("arde"): vale = vale and _todas_pocas().any(func(q: Node) -> bool: return q.call("arde"))
		if vale and not hud.voz.ocupada(): _ditos[a.texto] = true; hud.voz.fala(a.quem, a.texto)

## Volta do começo desta leva: portões inteiros e um pouco mais fortes, monstros um pouco mais fracos.
func _de_novo(perdeu: String, total: int) -> void:
	_seca(); var conta := Vector2i(leva, total); await m._caiu(arena, {"volta_x": gs[gs.size() / 2].global_position.x}, "", float(leva) / maxf(total, 1.0), conta)
	for g in gs: g.arruma(float(p.get("vida", 100.0)) * (1.0 + 0.2 * mini(falhas, 4))); _sem_selo(g)
	Game.combate.cerco = gs.duplicate(); if p.has("golem"): _golem()
	if perdeu == "portao": hud.voz.ja("guardiao", ["Portão a gente levanta. De novo!", "Eu segurei este sozinho sete anos. Com você é mais fácil. De novo.", "Mande uma página para cada portão. Elas gostam."][mini(falhas - 1, 2)])

# ---------------------------------------------------------------- aprender a dar ordens
func _ensina(que: String) -> void:
	var inv := Game.invocacoes; var alvo: WallGate = gs[0]; if que == "portao": hud.cerco.quer = alvo
	ensinando = true; inv.livre_de_custo = true; var t := 0.0; var disse := ""; j.tinta.soma(999.0)
	while m.is_inside_tree():
		await m.get_tree().process_frame; if m.get_tree().paused: continue
		t += m.get_process_delta_time(); var l := inv.ativos.filter(func(a: SummonAI) -> bool: return not a.fica)
		if l.any(func(a: SummonAI) -> bool: return a.ordem == "guarda" and (que == "ordem" or a.portao == alvo)): break
		for a: SummonAI in l: a.resta = maxf(a.resta, 6.0)                                               # ninguém some no meio da lição
		var agora := "chama" if l.is_empty() else "manda"
		if agora != disse or hud._dica_acao == "":
			disse = agora; if agora == "chama": inv.descanso.zera(); hud.dica("ordem", "Chame uma página", Game.dados.atalhos[0])
			else: hud.dica("ordem", "Toque de novo na página: ela fica de guarda" if que == "ordem" else ("Toque no portão da esquerda" if Game.toque else "Clique no portão da esquerda (ou tecla 5)"), l[-1].pagina)
		if t > 45.0 or Game.auto and t > 4.0: break
	ensinando = false; inv.livre_de_custo = false; hud.tira_dica(); hud.cerco.quer = null; Sound.toca("nota_alta", -6.0); await espera(0.6)

# ---------------------------------------------------------------- para o robô
## O portão no chão mais perto (ele precisa ir lá pintar).
func no_chao() -> WallGate: var l := gs.filter(func(g: WallGate) -> bool: return g.caido); return l[0] if not l.is_empty() else null
## Quem está batendo no portão mais fraco.
func urgente() -> InkEnemy:
	var melhor: InkEnemy = null; var nota := 1e9
	for e in Game.combate.inimigos:
		if not e.vivo() or not e.alvejavel: continue
		var n := absf(e.global_position.x - j.global_position.x) + (30.0 * e.meta.fracao() if e.meta and e.meta.de_pe() else 34.0); if n < nota: nota = n; melhor = e
	return melhor
