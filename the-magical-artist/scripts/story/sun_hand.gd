extends StoryScene
## O ponteiro (capítulo 10): a vela do relógio de sol ainda obedece ao pincel. Um traço de vento, e a sombra corre pela arena para o lado em que o Sakray olha. O mesmo vento leva embora o chapéu dos Sedentos; quem fica no sol, seca até virar papel.
## passo: {luta: o passo "luta" inteiro, mastro: x, vai: [de, ate] da sombra, cada: segundos entre dois ventos, ensina: [quem, texto], falas: {seca, foge, volta: [quem, texto]}, fim: falas}
const LARGO := 2.8                             # meia sombra
const SECO := 0.075                            # da vida dele, por segundo, depois de seco
var _fim := false
var _s := {}
var _no: Node3D
var _cx := 0.0
var _p: Dictionary
var _n := 0
var _disse := {}
var _tw: Tween

func _cena(p: Dictionary) -> void:
	_p = p; var d: Node3D = Game.nivel.deserto; _no = Game.nivel.pecas["ds_mastro_vela_c"][0]
	for q: Dictionary in d.sombras: var c := (float(q.a) + float(q.b)) * 0.5; if c > 68.0 and c < 81.0: _s = q
	_cx = (float(_s.a) + float(_s.b)) * 0.5; var z0: float = _s.z0; _s.z0 = -2.6; _leva(_cx)
	for q: String in m.gente: m.gente[q].visible = false                      # o amigo espera atrás da vela: a luta já é cheia para o telefone
	var longe := _sem_contorno(); _vigia(); await m._luta(p.luta); _fim = true; _voltam(m.gente.values(), longe)
	m.convite_extra = ""; hud.tira_dica()
	if _tw: _tw.kill()
	await falas_de_voz(p.fim); _s.z0 = z0; anima(_leva, _cx, 79.2, 1.4); await m.get_tree().create_timer(0.4, false).timeout

func falas_de_voz(l: Array) -> void: for f: Array in l: hud.voz.fala(f[0], f[1])
func _leva(x: float) -> void: _cx = x; Game.nivel.deserto.leva(_s, x); _no.rotation_degrees.y = lerpf(40.0, -46.0, inverse_lerp(float(_p.vai[0]), 79.2, x))

## O que fica longe da briga perde o contorno enquanto a luta dura (é a mesma peça desenhada duas vezes). Guarda [malha, superfície, como estava].
func _sem_contorno() -> Array:
	var l := []; var nos: Array = []
	for k: String in ["cs_porao", "ds_nau_castelo"]: nos.append_array(Game.nivel.pecas.get(k, []))
	for c: Node in Game.nivel.get_children(): if String(c.name).begins_with("TresDePapel") or String(c.name).begins_with("fechadura_"): nos.append(c)
	for n: Node in nos:
		var malhas: Array = n.find_children("*", "MeshInstance3D", true, false); if n is MeshInstance3D: malhas.append(n)
		for g: MeshInstance3D in malhas:
			if g.mesh == null: continue
			if g.material_override:
				if g.material_override.next_pass: l.append([g, -1, g.material_override]); g.material_override = g.material_override.duplicate(); g.material_override.next_pass = null
				continue
			for s in g.mesh.get_surface_count():
				var mt := g.get_active_material(s); if mt == null or mt.next_pass == null: continue
				l.append([g, s, g.get_surface_override_material(s)]); var so := mt.duplicate(); so.next_pass = null; g.set_surface_override_material(s, so)
	return l

## Os amigos e o contorno voltam quando as invocações se desfazem.
func _voltam(nos: Array, longe: Array) -> void:
	for i in 40:
		await m.get_tree().create_timer(0.15, false).timeout
		if not is_instance_valid(Game.invocacoes) or Game.invocacoes.get_child_count() == 0: break
	for g: Variant in nos: if is_instance_valid(g): BookShelf.simples(g, 0.3); g.visible = true
	for q: Array in longe: _repoe(q)
func _repoe(q: Array) -> void:
	if not is_instance_valid(q[0]): return
	if int(q[1]) < 0: q[0].material_override = q[2]
	else: q[0].set_surface_override_material(q[1], q[2])

func _vigia() -> void:
	var t := 1.6; var meu := false; var gota := 0.0
	while not _fim and m.is_inside_tree():
		await m.get_tree().physics_frame; if _fim or not m.is_inside_tree(): break
		var dt := m.get_physics_process_delta_time(); t -= dt; gota -= dt; _seca(dt, gota <= 0.0); if gota <= 0.0: gota = 0.5
		var pode := t <= 0.0 and j.livre() and Game.combate.vivos() > 0
		if pode and not meu: meu = true; m.convite_extra = "Pintar o vento"; if _n == 0: hud.voz.ja(_p.ensina[0], _p.ensina[1])
		elif not pode and meu: meu = false; m.convite_extra = ""
		if meu and Input.is_action_just_pressed("usar"): meu = false; m.convite_extra = ""; hud.oferece(""); t = float(_p.cada); _n += 1; _sopra(j.lado)
	if meu: m.convite_extra = ""

## Quem está seco vira papel aos poucos. Não precisa de golpe nenhum.
func _seca(dt: float, mostra: bool) -> void:
	if mostra: for q: Node in Game.combate.inimigos + Game.invocacoes.get_children(): if not q.has_meta("leve"): q.set_meta("leve", true); BookShelf.simples(q, 0.28)
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.tipo != "sedento" or not e.vivo() or e.estado == "nasce": continue
		if e.call("na_sombra"):
			if not e.get("chapeu") and e.estado != "seca": _diz("volta")
			continue
		if float(e.get("_seca")) < 0.9: continue
		_diz("seca"); e.vida -= e.vida_max * SECO * dt
		if mostra: fx.respingo(e.centro(), Vector3(0.2, 1, 0.2), 1.8, 4, [Color("f0e2bc"), Color("c9a86a")], 0.10, 0.9, 0.4)
		if e.vida <= 1.0: Sound.toca("papel", 0.0, 0.8); e.recebe(5.0, Vector3.UP, 0.0)

func _diz(k: String) -> void: if not _disse.has(k) and _p.falas.has(k) and not hud.voz.ocupada(): _disse[k] = true; hud.voz.fala(_p.falas[k][0], _p.falas[k][1])

## O traço corre no ar, a vela enche, o mastro gira e a sombra vai atrás.
func _sopra(s: float) -> void:
	j.corpo.gesto("comandar", 0.06, 1.3); Sound.toca("pincelada", -2.0, 0.9); Sound.toca("vento", -1.0, 1.0); var o := j.centro(); var risco := InkTrail.new().estilo("tinta"); risco.vida = 0.7; risco.max_pontos = 60; Game.nivel.add_child(risco)
	var ate := clampf(_cx + s * 6.4, float(_p.vai[0]), float(_p.vai[1])); var topo := _no.global_position + Vector3(0, 4.4, 0.6); var c := (o + topo) * 0.5 + Vector3(-s * 2.0, 1.2, 0.5)
	for i in 15: var u := i / 14.0; risco.ponto(o.bezier_interpolate(o.lerp(c, 0.7), c.lerp(topo, 0.4), topo, u) + Vector3(0, 0.16 * sin(u * 14.0), 0), 0.34 * sin(PI * clampf(u, 0.05, 0.95)), 0.9, Vector3.UP); await m.get_tree().physics_frame
	get_tree_timer(risco); if not m.is_inside_tree(): return
	Sound.toca("toldo", 0.0, 0.9); cam.treme(0.25); if _tw: _tw.kill()
	_tw = m.create_tween(); _tw.tween_method(_leva, _cx, ate, 1.15).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	for k in 5: var x := lerpf(float(_p.luta.arena[0]), float(_p.luta.arena[1]), k / 4.0); fx.respingo(Vector3(x, chao(x) + 0.7 + 0.4 * (k % 3), 0.3), Vector3(s, 0.1, 0), 8.0, 6, [Color("fff3d6"), Color("e8d6a8"), Color("7fc4ff")], 0.13, 0.9, 0.2)
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.tipo != "sedento" or not e.vivo() or e.estado == "nasce" or not e.get("chapeu"): continue
		e.call("derruba_chapeu", s); e.set("_vchapeu", Vector3(s * 9.0, 6.5, -2.2)); _some(e); _diz("foge")

func get_tree_timer(n: Node) -> void: m.get_tree().create_timer(1.2, false).timeout.connect(n.queue_free)
## O chapéu vai com o vento: desta vez não há o que buscar, só a sombra.
func _some(e: InkEnemy) -> void:
	await m.get_tree().create_timer(1.0, false).timeout; if not is_instance_valid(e): return
	var c: Variant = e.get("solto"); if is_instance_valid(c): e.set("solto", null); (c as Node).queue_free()
