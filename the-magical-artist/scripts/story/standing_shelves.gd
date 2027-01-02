extends StoryScene
## As estantes de pé (capítulo 17): o Guardião, remendado, põe três estantes de pé, e as folhas vivas que sobraram vão atrás dos livros. Quando o jogador chama, ele varre com a mão o lado para onde o Sakray olha.
## passo: {estantes: [[x, z, giro]...], vida, arena, dist, ondas: [[[tipo, x, z, estante]...]...], cada: segundos entre duas varridas, ensina: [quem, texto], varre: [[quem, texto]...], termina: {todas, algumas, nenhuma: falas}, premio: id}
var gigante: BigBoss
var _est: Array = []
var _fim := false
var _n := 0
var _veu: MeshInstance3D                       # tinta escura entre as estantes dele e as do fundo
var _diz := -2
var _p: Dictionary

func _cena(p: Dictionary) -> void:
	_p = p; BookShelf.alivia_fundo(); m.entra_cena(); gigante = acha(m); _est = BookShelf.todas(p.estantes); var a := Vector2(p.arena[0], p.arena[1]); var meio := (a.x + a.y) * 0.5; cam.cena(Vector3(meio - 1.0, chao(meio) + 3.4, 14.5), Vector3(meio, chao(meio) + 1.3, -3.0), 1.2, 44.0)
	_veu = quadro(BookShelf.mancha(), Vector2(64, 26)); var mv: StandardMaterial3D = _veu.material_override; mv.albedo_color = Color("0c1a4a", 0.0); Game.nivel.add_child(_veu); _veu.global_position = Vector3(meio, chao(meio) + 3.0, -8.6); _veu.create_tween().tween_property(mv, "albedo_color:a", 0.72, 1.4)
	gigante.toca("refaz", 0.3)
	for e: BookShelf in _est: e.arruma(float(p.vida)); e.vigiada = true; e.position.y -= 3.8; e.create_tween().tween_property(e, "position:y", e.position.y + 3.8, 0.8).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("golem", -2.0, 0.8); cam.treme(0.4); await espera(0.45)
	gigante.toca("parado", 0.4); var k := 0
	for q: String in m.gente: var v: Villager = m.gente[q]; v.segue(0.0); v.corre(a.x - 5.0 - 0.9 * k); k += 1
	await falas(p.antes); hud.cala(); await m.sai_cena(0.7); hud.objetivo("Proteja as estantes")
	var ondas: Array = []
	for o: Array in p.ondas:
		var l: Array = []
		for q: Array in o: l.append([q[0], q[1], q[2], {"meta": _est[int(q[3])], "meta_dx": -1.2 + 0.8 * l.size()}] if int(q[3]) >= 0 else [q[0], q[1], q[2]])
		ondas.append(l)
	for q: String in m.gente: m.gente[q].visible = false                      # esperam atrás do portão: eram 130 mil triângulos a mais no meio da luta
	var c := Game.combate; c.cerco.assign(_est); c.cerco_dano = 1.0; _vigia(); await m._luta({"arena": p.arena, "ondas": ondas, "musica": "cerco", "depois": "deserto", "dist": p.dist})
	_fim = true; for q: String in m.gente: m.gente[q].visible = true
	m.convite_extra = ""; hud.tira_dica(); c.cerco.clear(); c.cerco_dano = 0.5; hud.objetivo(""); var vu := _veu; var tv := vu.create_tween(); tv.tween_property(vu.material_override, "albedo_color:a", 0.0, 1.6); tv.tween_callback(vu.queue_free); var de_pe: int = _est.filter(func(e: BookShelf) -> bool: return e.de_pe()).size()
	m.entra_cena(); cam.cena(Vector3(meio, chao(meio) + 2.8, 12.0), Vector3(meio, chao(meio) + 1.0, -3.0), 0.9, 42.0); gigante.toca("refaz", 0.3)
	for e: BookShelf in _est: e.vigiada = false
	for e: BookShelf in _est: if e.caido: e.ergue(); Sound.toca("golem", -5.0, 0.9)
	await espera(0.8); gigante.toca("parado", 0.4); await falas(p.termina.todas if de_pe == _est.size() else p.termina.algumas if de_pe > 0 else p.termina.nenhuma); hud.cala(); if de_pe == _est.size(): await m._da_premio(p.premio, j.centro())

func _vigia() -> void:
	var t: float = float(_p.cada) * 0.35; var meu := false; var caiu := false; var fora := j.estado
	while not _fim and m.is_inside_tree():
		await m.get_tree().physics_frame; if _fim or not m.is_inside_tree(): break
		if j.estado == PlayerController.VENCIDO: caiu = true
		elif caiu: caiu = false; for e: BookShelf in _est: e.arruma(float(_p.vida))
		t -= m.get_physics_process_delta_time(); var pode := t <= 0.0 and j.livre() and Game.combate.vivos() > 0
		_avisa(); if Engine.get_physics_frames() % 20 == 0: for o: Node in Game.combate.inimigos + Game.invocacoes.get_children(): if not o.has_meta("leve"): o.set_meta("leve", true); BookShelf.simples(o, 0.28)     # nessa distância ninguém vê a diferença
		if pode and not meu: meu = true; m.convite_extra = "Chamar o Guardião"; if _n == 0: hud.voz.ja(_p.ensina[0], _p.ensina[1])
		elif not pode and meu: meu = false; m.convite_extra = ""
		if meu and Input.is_action_just_pressed("usar"): meu = false; m.convite_extra = ""; hud.oferece(""); t = float(_p.cada); _n += 1; _varre(j.lado)
	if meu: m.convite_extra = ""

## Qual delas está apanhando agora: o objetivo diz o lado, mesmo com ela fora da tela.
func _avisa() -> void:
	var q := -1
	for i in _est.size(): if _est[i].em_perigo() and (q < 0 or _est[i].fracao() < _est[q].fracao()): q = i
	if q == _diz: return
	_diz = q; hud.objetivo("Proteja as estantes" if q < 0 else "Atacam a estante " + ["da esquerda", "do meio", "da direita"][q] + "!")

## A mão dele passa rente ao chão, do Sakray até a ponta do pátio. Os livros desse lado ganham fôlego.
func _varre(s: float) -> void:
	var g := gigante; var x0 := j.global_position.x; var a := Vector2(_p.arena[0], _p.arena[1]); var ate: float = a.y if s > 0.0 else a.x; j.corpo.gesto("comandar", 0.06, 1.3); Sound.toca("rosna", -4.0, 0.6); g.rotation.y = 0.5 * s; g.modelo.rotation.y = 0.0; g.toca("varre", 0.12, 1.25)
	for k in 4: fx.onda(Vector3(lerpf(x0 + s, ate, k / 4.0), chao(x0), 0.0), 1.6, Color("7fc4ff"), 0.6, 0.12)
	await _seg(0.55); if not m.is_inside_tree(): return
	Sound.toca("vira", 2.0, 0.6); Sound.toca("pancada", -4.0, 0.9); cam.treme(0.9); var ja := {}
	for k in 12:
		var x := lerpf(x0, ate, k / 11.0); fx.respingo(Vector3(x, chao(x) + 0.5, 0.3), Vector3(s, 0.5, 0.2), 7.0, 7, [Color("fff3d6"), Color("e8d6a8"), Color("7fc4ff")], 0.2, 0.8, 0.5)
		for e: InkEnemy in Game.combate.inimigos.duplicate():
			if ja.has(e) or not e.vivo() or not e.hostil or (e.global_position.x - x0) * s < -0.4 or (e.global_position.x - x) * s > 1.2: continue
			ja[e] = true; fx.clarao(e.centro(), 2.4, 0.3, 1.2, 1.4); e.recebe(maxf(e.vida_max * 0.62, 20.0), Vector3(s, 0.3, 0), 10.0); Sound.toca("em_cheio", -3.0)
		await _seg(0.035)
	for e: BookShelf in _est: if (e.global_position.x - x0) * s > -1.0: e.remenda(0.15)
	var l: Array = _p.varre; if _n <= l.size(): hud.voz.ja(l[_n - 1][0], l[_n - 1][1])
	await _seg(0.7); if is_instance_valid(g): g.toca("parado", 0.4); g.create_tween().tween_property(g, "rotation:y", -0.12, 0.5)

func _seg(s: float) -> void: await m.get_tree().create_timer(s, false).timeout

## O Guardião remendado: o da luta, se ele ainda está em cena; senão (jogo salvo), ele já está no pátio.
static func acha(mm: MissionManager) -> BigBoss:
	var e: Variant = mm.chefe_e if is_instance_valid(mm.chefe_e) and mm.chefe_e is BigBoss else null
	if e == null: for q in Game.get_tree().get_nodes_in_group("guardiao_manso"): e = q
	if e == null: e = Game.combate.cria("rasgado", Vector3(219.8, Game.nivel.altura(219.8), -5.9), {"espera_cena": true})
	var g: BigBoss = e
	if not g.is_in_group("guardiao_manso"):
		g.add_to_group("guardiao_manso"); g.rendido = true; g.alvejavel = false; g.hostil = false; Game.combate.tira(g); g.set_process(false); g.set_physics_process(false); g.param("some", 0.0); g.param("energia", 0.6); g.cores(InkEnemy.AMIGO); g.visible = true; g.modelo.visible = true
	BookShelf.simples(g, 0.3); var tw := g.create_tween(); tw.tween_property(g, "global_position", Vector3(219.8, Game.nivel.altura(219.8), -5.9), 0.9).set_trans(Tween.TRANS_SINE); g.rotation.y = -0.12; g.toca("parado", 0.3); return g
