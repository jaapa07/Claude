extends StoryScene
## Luta no tatame (capítulo 8): os monstros saem das portas de correr. A porta que já soltou alguém mostra o desenho desbotado que guardava; pintada, ela solta o desenho e não solta mais ninguém até a leva acabar.
## passo: {arena: [a, b], portas: ["t1", "t2"], levas: [{quem: [[tipo, porta ou "" (cai do teto), dx]], ritmo, sobra, voz: [quem, texto], musica, volta: segundos até a porta pintada esperar de novo}], ensina: porta,
##   chefe: {x, vida: fator, foge: fração, fugiu: falas}, dist, musica, objetivo, avisos: [{quem, texto, leva / feitas / chefe}], depois, fim: [quem, texto]}

const MAX := 6
var p := {}
var arena := Vector2.ZERO
var portas: Array[SlideDoor] = []
var leva := 0
var falhas := 0
var feitas := 0                                 # quantas portas ele já pintou nesta luta
var chefe: StagehandEnemy
var _fila: Array = []
var _pausa := 0.0
var _saindo := {}                               # porta -> segundos até abrir
var _ditos := {}
var _volta := 0.0

func _cena(passo: Dictionary) -> void:
	p = passo; arena = Vector2(p.arena[0], p.arena[1]); Game.folga = 0.0; await aquece(m)
	for n: String in p.portas: var q: SlideDoor = m.mundo.portas["porta_" + n]; portas.append(q); q.apaga(); q.mostra(false, false); q.pronta.connect(_pintou.bind(q))
	m.portas = self; m._arena(arena, p.get("dist", 11.8)); if p.has("objetivo"): hud.objetivo(p.objetivo)
	Sound.musica(p.get("musica", "palco"), 0.8); var levas: Array = p.levas
	if p.has("chefe"): _poe_chefe()
	while m.is_inside_tree() and leva < levas.size():
		var ok := await _uma(levas[leva], leva)
		if not m.is_inside_tree(): return
		if ok: leva += 1; continue
		falhas += 1; await m._caiu(arena, {"volta_x": p.get("volta_x", (arena.x + arena.y) / 2.0)}, "", float(leva) / maxf(levas.size(), 1.0), Vector2i(leva, levas.size())); if p.has("chefe"): _poe_chefe()
	while m._pintando and m.is_inside_tree(): await m.get_tree().process_frame
	_recolhe(true); m.portas = null; hud.chefe(null); for q in portas: q.pronta.disconnect(_pintou.bind(q)); q.avisa(false); q.mostra(false, false); q.fecha()
	if j.estado == PlayerController.VENCIDO: j.levanta()
	Game.dados.marcas.erase(m._chave_da_luta()); Game.combate.limpa_orbes(); m._fim_arena(p); if p.has("fim"): hud.voz.ja(p.fim[0], p.fim[1])
	j.cura(24.0); await espera(0.7)

func _porta(n: String) -> SlideDoor:
	for q in portas: if q.id == "porta_" + n: return q
	return null

func _uma(l: Dictionary, n: int) -> bool:
	_fila = (l.quem as Array).duplicate(); _pausa = float(l.get("comeca", 0.5)); _saindo.clear(); _volta = float(l.get("volta", 0.0))
	for q in portas: q.apaga(); q.mostra(n > 0 or bool(p.get("prontas", false)), n > 0 or bool(p.get("prontas", false)))
	if l.has("voz") and not _ditos.has(l.voz[1]): _ditos[l.voz[1]] = true; hud.voz.ja(l.voz[0], l.voz[1])
	if l.has("musica"): Sound.musica(l.musica, 1.2)
	while m.is_inside_tree():
		await m.get_tree().process_frame
		if m._pintando or m.get_tree().paused or not m.is_inside_tree(): continue
		var dt := m.get_process_delta_time(); _pausa -= dt; _saidas(dt); _avisa(); _recolhe(); var vivos := Game.combate.vivos()
		if j.estado == PlayerController.VENCIDO: return false
		if not _fila.is_empty() and _pausa <= 0.0 and vivos + _saindo.size() < MAX: _solta(_fila.pop_front()); _pausa = float(l.get("ritmo", 1.5)); vivos = Game.combate.vivos()   # quem acabou de sair já conta: sem isto a luta fechava com o último de pé
		for q in portas: if q.feita and _volta > 0.0 and q.recarga <= 0.0: q.apaga(); q.mostra()                         # ele apaga o que o Sakray pintou, e a porta volta a esperar
		if chefe and is_instance_valid(chefe):
			if chefe.rendido: break
			if p.chefe.has("foge") and chefe.vida < chefe.vida_max * float(p.chefe.foge): break
			if _fila.is_empty() and vivos <= 1 and l.has("repete"): _fila = (l.repete as Array).duplicate(); _pausa = float(l.get("descanso", 7.0))
		elif _fila.is_empty() and _saindo.is_empty() and vivos <= int(l.get("sobra", 0)): break
	if p.has("guarda"): var s := ShadowStage.acha(p.guarda.palco); if s: s.apaga(p.guarda.id, 1.0, 0.8); s.brilha(p.guarda.id)
	if chefe: await _fim_do_chefe()
	else: await espera(float(l.get("respira", 0.9)))
	return true

## O golem vencido se desfaz, e quem sai de dentro do Imitador vai embora: aqui não é hora de virar página.
func _recolhe(todos := false) -> void:
	for n: Node in m.get_tree().get_nodes_in_group("libertos"):
		if not n.get("_vai") and (todos or float(n.get("t")) > 4.5): n.call("vai_embora"); fx.clarao((n as Node3D).global_position + Vector3(0, 0.8, 0.3), 1.8, 0.5, 0.7, 1.0)
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.tipo != "golem" or not e.rendido or e.t < 1.6 and not todos: continue
		fx.respingo(e.centro(), Vector3.UP, 5.0, 26, InkFx.SOMBRA, 0.2, 0.9); Sound.toca("desfaz", -4.0, 0.7); Game.combate.tira(e); e.queue_free()

# ---------------------------------------------------------------- quem sai e por onde
func _solta(q: Array) -> void:
	var n: String = q[1]; var w := _porta(n) if n != "" else null
	if w and (w.feita or m._pintando): return                                                    # porta pintada não solta mais ninguém
	if w: w.d.historia = true; w.avisa(); _saindo[w] = {"t": 0.75, "tipo": q[0], "dx": q[2] if q.size() > 2 else 0.0}
	else: var x := clampf(j.global_position.x + (float(q[2]) if q.size() > 2 else 2.6), arena.x + 1.0, arena.y - 1.0); _nasce(q[0], Vector3(x, chao(x), 0.3), 0.1)

func _saidas(dt: float) -> void:
	for w: SlideDoor in _saindo.keys():
		var d: Dictionary = _saindo[w]; var antes: float = d.t; d.t -= dt
		if d.t <= 0.0 and antes > 0.0: w.abre(0.22); var e := _nasce(d.tipo, w.soleira(d.dx), 0.0); if e: e.vel = Vector3(0, 0, 4.0)
		if d.t <= -0.85: w.fecha(); w.avisa(false); w.mostra(); _saindo.erase(w)

func _nasce(tipo: String, onde: Vector3, t: float) -> InkEnemy:
	var e := Game.combate.cria(tipo, onde, {"arena": arena, "nasce_t": t}); if falhas > 0: e.vida_max *= maxf(1.0 - 0.14 * falhas, 0.58); e.vida = e.vida_max
	return e

func _pintou(_id: String, q: SlideDoor) -> void:
	feitas += 1; q.recarga = _volta; _saindo.erase(q); while m._pintando and m.is_inside_tree(): await m.get_tree().process_frame
	if m.is_inside_tree(): DoorPower.solta(q, arena); if q.desenho == "onda" and Game.combate.vivos() > 0: j.tinta.soma(18.0)

func _avisa() -> void:
	for a: Dictionary in p.get("avisos", []):
		if _ditos.has(a.texto) or hud.voz.ocupada(): continue
		var vale: bool = (not a.has("leva") or leva >= int(a.leva)) and (not a.has("feitas") or feitas >= int(a.feitas)) and (not a.has("porta") or portas.any(func(q: SlideDoor) -> bool: return not q.d.historia and not q.feita))
		if a.has("estado"): vale = vale and Game.combate.inimigos.any(func(e: InkEnemy) -> bool: return e.estado == a.estado and e.t > 0.3)
		if vale: _ditos[a.texto] = true; hud.voz.fala(a.quem, a.texto)

# ---------------------------------------------------------------- o Contrarregra
func _poe_chefe() -> void:
	var x: float = p.chefe.get("x", (arena.x + arena.y) / 2.0); chefe = null
	for e in Game.combate.inimigos: if e is StagehandEnemy: chefe = e
	if chefe == null: chefe = Game.combate.cria("contrarregra", Vector3(x, chao(x), 0), {"arena": arena})
	chefe.arena = arena; chefe.espera_cena = false; chefe.vida_max *= float(p.chefe.get("vida", 1.0)) * maxf(1.0 - 0.12 * falhas, 0.6); chefe.vida = chefe.vida_max * float(p.chefe.get("comeca", 1.0)); chefe.fase = int(p.chefe.get("fase", 0)); hud.chefe(chefe)
	if p.has("guarda"):
		var g: Dictionary = p.guarda; chefe.alvo_cena = Vector3(g.x, chao(g.x) + float(g.y), g.z); if not chefe.pegou.is_connected(_pegou): chefe.pegou.connect(_pegou)
		_guarda = 1.0; var s := ShadowStage.acha(g.palco); if s: s.apaga(g.id, 1.0, 0.4)
var _guarda := 1.0
## Ele levou um pedaço do desenho: a menina de papel clareia, e ele ganha fôlego.
func _pegou() -> void:
	var g: Dictionary = p.guarda; _guarda = maxf(_guarda - 0.22, 0.30); var s := ShadowStage.acha(g.palco); if s: s.apaga(g.id, _guarda, 0.5)
	chefe.vida = minf(chefe.vida + chefe.vida_max * 0.07, chefe.vida_max); Sound.toca("racha_mascara", 0.0, 0.8); fx.respingo(chefe.alvo_cena, Vector3(0, 0.4, 1), 4.0, 16, InkFx.AZUL, 0.1, 0.6); hud.voz.ja(g.levou[0], g.levou[1])

func _fim_do_chefe() -> void:
	hud.chefe(null); chefe.alvejavel = false; chefe.espera_cena = true; for e: InkEnemy in Game.combate.inimigos.duplicate(): if e != chefe: e.set("_cortada", true); e.recebe(9999.0, Vector3.ZERO, 0.0)
	if j.estado == PlayerController.VENCIDO: j.levanta()
	Game.congela(0.12); Sound.toca("em_cheio", 0.0, 0.7); if not chefe.rendido: chefe.muda("espera")
	await espera(0.6)

# ---------------------------------------------------------------- nada nasce no meio da luta
static var _seguro: Array = []
static var _quente := false
## Carrega e desenha, bem pequeno na frente da câmera, tudo o que esta luta usa.
static func aquece(m_: MissionManager) -> void:
	if _quente: return
	_quente = true; (load("res://scripts/story/wall_siege.gd") as GDScript).call("segura")
	for f: String in ["res://assets/creatures/marionete.glb", "res://assets/creatures/contrarregra.glb", "res://assets/creatures/palco_cor.png", "res://data/enemies/marionete.tres", "res://data/enemies/contrarregra.tres", "res://scripts/enemy_ai/marionette_enemy.gd", "res://scripts/enemy_ai/stagehand_enemy.gd", "res://assets/environments/portas.png", "res://assets/shaders/sombra.gdshader", "res://assets/shaders/porta.gdshader", "res://audio/musica/palco.ogg", "res://audio/musica/castelo.ogg"]: if ResourceLoader.exists(f): _seguro.append(load(f))
	var q := Game.cam.cam; var p := q.global_position - q.global_basis.z * 3.0 - q.global_basis.y * 0.9; var l: Array[Node3D] = []
	for t: String in ["marionete", "contrarregra"]: var e := Game.combate.cria(t, p, {"espera_cena": true}); e._process(0.0); e.set_process(false); e.global_position = p; e.scale = Vector3.ONE * 0.02; l.append(e)
	for k: String in SlideDoor.DESENHOS: var o := DoorPower.folha(k); Game.nivel.add_child(o); o.global_position = p; o.scale = Vector3.ONE * 0.01; l.append(o)
	for k in 5: await m_.get_tree().process_frame
	for o in l:
		if o is InkEnemy: Game.combate.tira(o)
		o.queue_free()

# ---------------------------------------------------------------- para o robô
## A porta que vale a pena pintar agora: a mais perto, se houver gente de pé.
func a_pintar() -> SlideDoor:
	var melhor: SlideDoor = null; if Game.combate.vivos() < 2 and chefe == null: return null
	for q in portas: if not q.feita and not q.d.historia and q.fechada() and q.recarga <= 0.0 and (melhor == null or absf(q.global_position.x - j.global_position.x) < absf(melhor.global_position.x - j.global_position.x)): melhor = q
	return melhor
