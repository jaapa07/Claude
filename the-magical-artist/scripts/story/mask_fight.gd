extends StoryScene
## A luta contra o Mestre das Máscaras, uma máscara por vez. O chefe é MaskMasterEnemy; aqui ficam os avisos, os ajudantes, o abrigo da terceira e o que acontece quando ele cai.
## passo: {humor: "riso" | "furia" | "choro", arena: [a, b], x, vida, dist, objetivo, musica, almofada: [x, z], duplos, falas: {nome do aviso: [quem, texto]}, lugares: [x...] e ajudantes: [[[tipo, dx]...]...] (choro), depois}
## Avisos: comeca, voltou, duplo, duplo2, alcapao, cansou, protegido, azul, varre, metade, golpe_choro, onda, abrigo_1.._3

const ABRIGO := 1.65                          # o guarda-chuva dele é maior que o de gente
var p := {}
var arena := Vector2.ZERO
var e: MaskMasterEnemy
var falhas := 0
var erros := 0
var chuva: RainSheet
var _ditos := {}
var _guarda: InkUmbrella

func _cena(passo: Dictionary) -> void:
	p = passo; arena = Vector2(p.arena[0], p.arena[1]); Game.folga = 0.0; await aquece(m); var ok := false
	while m.is_inside_tree() and not ok:
		_poe(); m._arena(arena, p.get("dist", 12.6)); hud.objetivo(p.objetivo); Sound.musica(p.get("musica", "mestre"), 0.8); _fala("comeca")
		if p.humor == "choro": ok = await _abriga()
		else: ok = await _briga()
		if not m.is_inside_tree(): return
		if ok: break
		falhas += 1; m.guia = Vector3.INF; m.pede_golpe = false; m.pede_salto = false; if is_instance_valid(_guarda): _guarda.queue_free()
		var feito := 1.0 - e.vida / e.vida_max; await m._caiu(arena, {"volta_x": p.get("volta_x", arena.x + 2.0)}, "", feito)
	while m._pintando and m.is_inside_tree(): await m.get_tree().process_frame
	m.guia = Vector3.INF; m.pede_golpe = false; m.pede_salto = false; hud.chefe(null); hud.tira_dica()
	if j.estado == PlayerController.VENCIDO: j.levanta()
	for q: InkEnemy in Game.combate.inimigos.duplicate(): if q != e and not q is MaskDouble: q.recebe(9999.0, Vector3.ZERO, 0.0)
	Game.dados.marcas.erase(m._chave_da_luta()); Game.combate.limpa_orbes(); m._fim_arena({"depois": ""}); Sound.musica("", 1.4); Game.congela(0.14); Sound.toca("em_cheio", 0.0, 0.7); Game.cam.treme(0.8); await espera(0.7)

func _poe() -> void:
	var x: float = p.x;
	tira_atores(); e = Game.combate.cria("mestre", Vector3(x, chao(x), 0), {"arena": arena, "humor": p.humor}); e.vida_max *= float(p.get("vida", 1.0)) * maxf(1.0 - 0.13 * falhas, 0.55); e.vida = e.vida_max; hud.chefe(e, Game.dados.marcas.get(m._chave_da_luta(), 0.0))
	if p.has("almofada"): e.almofada = Vector3(p.almofada[0], chao(p.almofada[0]), p.almofada[1])
	for k in int(p.get("duplos", 0)): var d: MaskDouble = Game.combate.cria("mestre_duplo", Vector3(x, chao(x), -0.6), {"arena": arena}); d.dono = e; e.duplos.append(d)
	e.dica = erros > 1; e.errou.connect(_errou); e.bateu_no_choro.connect(_no_choro); e.cansou.connect(_fala.bind("cansou")); if p.humor == "choro": e.faz_ondas()

func _fala(k: String, ja := true) -> void:
	if _ditos.has(k) or not p.get("falas", {}).has(k): return
	if not ja and hud.voz.ocupada(): return
	_ditos[k] = true; var f: Array = p.falas[k]; hud.voz.ja(f[0], f[1])

# ---------------------------------------------------------------- riso e fúria
func _errou() -> void:
	erros += 1; _fala("duplo" if erros == 1 else "duplo2"); if erros >= 2: e.dica = true

func _briga() -> bool:
	while m.is_inside_tree():
		await m.get_tree().process_frame
		if m.get_tree().paused or not m.is_inside_tree(): continue
		if e.rendido: return true
		if j.estado == PlayerController.VENCIDO: return false
		_avisa(); _robo()
	return false

func _avisa() -> void:
	match e.estado:
		"joga": if e.t > 0.4: _dica("defende", "defender", "A arma girando devolve as máscaras", "Segure o escudo: as máscaras voltam para ele"); if e._voltaram > 0: _fala("voltou")
		"some": if e.t > 1.1: _dica("duplo", "atacar", "Bata no que não está rindo", "Bata no que não está rindo"); _fala("some", false)
		"baixa": if e.t > 0.6: _fala("alcapao", false); _dica("alcapao", "esquivar", "Saia de cima do círculo", "Saia de cima do círculo")
		"varre": if e.t > 0.2: _dica("varre", "pular", "Pule o anel", "Pule o anel")
	if e.protegido(): if e.t > 0.3: _fala("protegido", false); _dica("poca", "atacar", "Bata em cima das poças para pintá-las de azul", "Golpeie em cima das poças: elas ficam azuis")
	if e.fase > 0: _fala("metade", false)

func _dica(k: String, acao: String, texto: String, toque: String) -> void:
	if _ditos.has("d_" + k): return
	_ditos["d_" + k] = true; hud.dica(acao, toque if Game.toque else texto)

## O que um jogador atento faria: ir ao verdadeiro, repintar as poças, pular o anel.
func _robo() -> void:
	m.guia = Vector3.INF; m.pede_golpe = false; m.pede_salto = false
	if e.estado == "varre" and e.t > 0.95: var r := 9.0 * (e.t - 0.95) / 1.1; m.pede_salto = absf(absf(j.global_position.x - e.global_position.x) - r) < 1.4
	if e.estado == "some" and e.visible and e.t > 1.4 and e.t < 11.0: m.guia = e.global_position; m.pede_golpe = true; return
	if e.humor == "furia" and e.estado in ["espera", "varre"]: for q in e.pocas: if q.arde() and not q._indo: m.guia = q.global_position + Vector3(-1.5 * signf(q.global_position.x - j.global_position.x + 0.01), 0, 0.2); m.pede_golpe = true; return

# ---------------------------------------------------------------- choro
func _no_choro() -> void: _fala("golpe_choro"); hud.palavras.diz("...", e.centro() + Vector3(0, 1.3, 0.2), Color("9fc4f4"), 46, 0.7)

func _abriga() -> bool:
	chuva = RainSheet.new(); Game.nivel.add_child(chuva); chuva.chove(1.0); var l: Array = p.lugares
	while m.is_inside_tree() and e.estado == "nasce": await m.get_tree().process_frame
	e.muda("chora")
	for k in l.size():
		if not await _anda_ate(l[k]): return _seca(false)
		e.pausa_onda = 0.6; hud.objetivo("Chegue até ele e pinte um abrigo"); if k == 0: _dica("onda", "pular", "Pule as ondas", "Pule as ondas")
		if not await _chega(): return _seca(false)
		m.guia = Vector3.INF; m.pede_salto = false; e.limpa_ondas(); e.pausa_onda = 99.0; _guarda = InkUmbrella.new("abrigo_%d" % k, ABRIGO); Game.nivel.add_child(_guarda); var gx := e.global_position.x + 0.6 * (signf(e.global_position.x - j.global_position.x) if p.lugares[k] > arena.x + 6.0 else 1.0); _guarda.global_position = Vector3(gx, chao(gx), -0.7); hud.tira_dica()
		await m._pinta_lacuna(_guarda); if not m.is_inside_tree(): return false
		chuva.abrigo = _guarda; _recolhe(true); e.calmo = k + 1; e.vida = e.vida_max * (1.0 - float(k + 1) / l.size()); e._flash = 0.6; _ditos.erase("golpe_choro"); _fala("abrigo_%d" % (k + 1))
		if k >= l.size() - 1: break
		hud.objetivo("Proteja o guarda-chuva"); if not await _protege(p.ajudantes[k] if k < (p.get("ajudantes", []) as Array).size() else []): return _seca(false)
		chuva.abrigo = null; _guarda.derrete(); _guarda = null; _recolhe(false); _fala("vento_%d" % (k + 1))
	chuva.chove(0.25, 2.0); e.acaba(); m.guarda_chuva = _guarda; m.chuva = chuva; return true

## Debaixo do abrigo ele se encolhe e as máscaras das costas se fecham.
func _recolhe(sim: bool) -> void: e.gesto("parado_choro" if sim else "chovendo", 0.6); e.create_tween().tween_property(e.corpo, "leque", 0.0 if sim else 1.0, 0.8).set_trans(Tween.TRANS_SINE)

func _seca(v: bool) -> bool:
	if is_instance_valid(chuva): chuva.para(0.4)
	return v

## Ele se desfaz na chuva e se junta em outro canto do telhado; os anéis na água mostram para onde foi.
func _anda_ate(x: float) -> bool:
	if absf(e.global_position.x - x) < 0.5: return true
	e.gesto("anda_choro", 0.3, 1.3); e.pausa_onda = 99.0; e.alvejavel = false; var some := 0.0; var gota := 0.0; Sound.toca("escorre", -2.0, 0.7)
	while m.is_inside_tree() and (absf(e.global_position.x - x) > 0.1 or some > 0.0):
		await m.get_tree().process_frame; if m.get_tree().paused: continue
		if j.estado == PlayerController.VENCIDO: e.param(&"some", 0.0); return false
		var dt := m.get_process_delta_time(); var foi := absf(e.global_position.x - x) <= 0.1; if foi and some >= 1.0: e.gesto("chovendo", 0.0); Sound.toca("refeito", -4.0, 0.7)
		some = move_toward(some, 0.0 if foi else 1.0, dt * 1.3); e.param(&"some", some); gota -= dt
		e.global_position.x = move_toward(e.global_position.x, x, dt * (5.5 if some >= 1.0 else 0.78)); m.guia = Vector3(clampf(x - 4.5, arena.x + 1.0, arena.y), 0, 0.3)
		if some > 0.6 and gota <= 0.0: gota = 0.16; var o := Vector3(e.global_position.x, chao(e.global_position.x) + 0.06, e.global_position.z); fx.onda(o, 1.1, Color("5aa6ff"), 0.6, 0.12); fx.respingo(o, Vector3.UP, 2.2, 5, [Color("0c1c46"), Color("5aa6ff")], 0.07, 0.5)
	e.alvejavel = true; return m.is_inside_tree()

func _chega() -> bool:
	var seco := 0.0
	while m.is_inside_tree():
		await m.get_tree().process_frame; if m.get_tree().paused: continue
		if j.estado == PlayerController.VENCIDO: return false
		_fala("onda", false); var d := absf(j.global_position.x - e.global_position.x); m.guia = e.global_position + Vector3(-1.5 * signf(e.global_position.x - j.global_position.x), 0, 0.4); m.pede_salto = e._ondas.any(func(q: Array) -> bool: return q[4] > 0.3 and (j.global_position.x - q[1]) * q[2] > 0.0 and absf(j.global_position.x - q[1]) < 1.3)
		seco = seco + m.get_process_delta_time() if d < 2.6 and j.is_on_floor() and j.livre() else 0.0
		if seco > 0.12: return true
	return false

## O que ele chora ganha pernas e vai atrás do abrigo.
func _protege(l: Array) -> bool:
	var i := 0
	for q: Array in l: var x := clampf(e.global_position.x + float(q[1]), arena.x + 0.8, arena.y - 0.8); Game.combate.cria(q[0], Vector3(x, chao(x), 0.4 - 0.4 * (i % 3)), {"arena": arena, "nasce_t": 0.35 * i}); i += 1
	e.alvejavel = false
	while m.is_inside_tree() and Game.combate.inimigos.any(func(q: InkEnemy) -> bool: return q != e and q.vivo()):
		await m.get_tree().process_frame; if j.estado == PlayerController.VENCIDO: return false
	e.alvejavel = true; await espera(0.6); return m.is_inside_tree()

# ---------------------------------------------------------------- para as cenas
## O Mestre que ficou em cena depois da luta. Quem começa a missão no meio ganha um igual.
## Quem ficou em cena de uma luta para a outra: só pode haver um Mestre.
static func atores() -> Array: return Game.combate.get_children().filter(func(q: Node) -> bool: return q is MaskMasterEnemy or q is MaskDouble)
static func tira_atores() -> void: for q: InkEnemy in atores(): Game.combate.tira(q); q.queue_free()
static func ator(x: float, humor_: String) -> MaskMasterEnemy:
	for q in atores(): if q is MaskMasterEnemy and not q.is_queued_for_deletion(): return q
	var n: MaskMasterEnemy = Game.combate.cria("mestre", Vector3(x, Game.nivel.altura(x), 0), {"humor": humor_}); n._some = 0.0; n.corpo.param(&"some", 0.0); n.rendido = true; n.alvejavel = false; n.estado = "vencido"; n.tres_quartos = false; return n

static var _seguro: Array = []
static var _quente := false
## Carrega e desenha, bem pequeno na frente da câmera, tudo o que as três lutas usam.
static func aquece(m_: MissionManager) -> void:
	if _quente: return
	_quente = true
	for f: String in ["res://assets/characters/mestre/mestre.glb", "res://data/enemies/mestre.tres", "res://data/enemies/mestre_duplo.tres", "res://assets/environments/mascaras.webp", "res://assets/environments/portas.png", "res://assets/shaders/sombra.gdshader", "res://assets/shaders/chuva_tinta.gdshader", "res://assets/creatures/raiva/poca.gdshader", "res://assets/creatures/raiva/onda.gdshader", "res://audio/musica/mestre.ogg", "res://audio/musica/amanhecer.ogg", "res://assets/ui/retratos/pai_mascara.webp", "res://assets/ui/retratos/filha.webp", "res://assets/ui/retratos/povo.webp", "res://assets/ui/retratos/sombra.webp", "res://assets/ui/retratos/mascareiro_furia.webp", "res://assets/ui/retratos/mascareiro_choro.webp", "res://assets/characters/festa/rostos.webp", "res://assets/characters/festa/mascaras.glb"]: if ResourceLoader.exists(f): _seguro.append(load(f))
	for n: String in ["riso", "ruge", "racha_mascara", "tampa", "mira", "vira", "pancada", "escorre", "refeito", "puxa_ar"]: if ResourceLoader.exists("res://audio/sfx/%s.ogg" % n): _seguro.append(load("res://audio/sfx/%s.ogg" % n))
	var q := Game.cam.cam; var o := q.global_position - q.global_basis.z * 3.0 - q.global_basis.y * 0.9; var l: Array[Node3D] = []
	for h: String in ["riso", "furia", "choro"]: var c := MaskMasterBody.new(h); Game.nivel.add_child(c); c.global_position = o; c.scale = Vector3.ONE * 0.02; l.append(c)
	var tv := MaskFather.new(); Game.nivel.add_child(tv); tv.global_position = o; tv.scale = Vector3.ONE * 0.02; l.append(tv)
	var b := MaskOrb.new(); b.set_process(false); Game.nivel.add_child(b); b.global_position = o; b.scale = Vector3.ONE * 0.02; l.append(b); var w := DoorPower.folha("onda"); Game.nivel.add_child(w); w.global_position = o; w.scale = Vector3.ONE * 0.01; l.append(w)
	var r := RainSheet.new(); r.forca = 0.02; Game.nivel.add_child(r); l.append(r); var u := InkUmbrella.new("aquece"); Game.nivel.add_child(u); u.global_position = o; u.scale = Vector3.ONE * 0.01; l.append(u)
	var pc := RagePool.nova(Game.nivel, Vector3(o.x, 0, 0), Vector2(0.05, 0.05)); l.append(pc); RagePool.onda(o, 0.05, 0.1)
	for k in 5: await m_.get_tree().process_frame
	_seguro = _seguro.filter(func(x: Variant) -> bool: return x is Resource)
	for n in l: n.queue_free()
