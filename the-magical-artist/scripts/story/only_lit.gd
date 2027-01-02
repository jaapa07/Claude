extends StoryScene
## Só o que a luz toca (capítulo 14). Um monstro só, num porão com três lampiões altos: no escuro a mão dele segura o arco, e a flecha acende o lampião; na luz volta a espada, e o golpe pega.
## passo: {ids: [lampiões da luta], raio, primeiro: id que se acende antes, luta: passo "luta", falas: {chega, sopro, susto, engasgo, tudo, fim: [quem, texto]}}
var a: Node3D
var l: Dictionary
var e: HoldBreath
var _disse := {}
var _raios := {}
var _liga := {}
var _vez := 0
var _dica := ""

func _cena(p: Dictionary) -> void:
	a = j.o_arco(); l = Game.nivel.lampadas; for i: String in p.ids: _raios[i] = l[i].alcance; l[i].alcance = p.raio; var c := _acendeu.bind(l[i], p); l[i].acendeu.connect(c); _liga[i] = c
	var um: Node3D = l[p.primeiro]; hud.dica("atacar", "Segure para puxar, solte para atirar")
	while um.estado != "acesa":
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if not a.ativo and not Game.cena: a.pega(14.0)
		m.alvo_x = um.global_position.x - 2.4; m.pede = "atacar" if absf(um.global_position.x - j.global_position.x) < 6.0 and Engine.get_physics_frames() % 60 < 3 else ""
	m.pede = ""; m.alvo_x = INF; hud.tira_dica(); _fala(p, "chega"); hud.objetivo(p.objetivo); var fim := [false]; var vigia := func() -> void: await m._luta(p.luta); fim[0] = true
	vigia.call()
	while not fim[0]:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		_cuida(p)
	hud.chefe(null); a.guarda(); a.visible = false; hud.tira_dica(); m.guia = Vector3.INF; m.pede_golpe = false
	for i: String in p.ids: l[i].acendeu.disconnect(_liga[i]); l[i].alcance = _raios[i]; if l[i].estado != "acesa": l[i].acende_ja()
	_fala(p, "fim")

## Um quadro da luta: quem está na mão dele, o que a tela pede e para onde o robô vai.
func _cuida(p: Dictionary) -> void:
	if not is_instance_valid(e) or not e.vivo():
		var q := Game.combate.inimigos.filter(func(o: InkEnemy) -> bool: return o is HoldBreath and o.vivo()); m.guia = Vector3.INF; m.pede_golpe = false
		if q.is_empty(): return
		e = q[0]; _vez += 1; for i: String in p.ids: l[i].ja("acesa" if i == p.primeiro else "apagada")
		hud.chefe(e, Game.dados.marcas.get(m._chave_da_luta(), 0.0)); e.engasgou.connect(func() -> void: _fala(p, "engasgo")); e.apagou_tudo.connect(func() -> void: _fala(p, "tudo", true)); e.engoliu.connect(func() -> void: _fala(p, "engoliu")); _dica = ""
	var luz := e.na_luz(); e.alvejavel = luz and not e.escorre
	if luz and a.ativo and a.parada(): a.guarda(); a.visible = false; Sound.toca("vira", -12.0, 0.9)
	elif not luz and not a.ativo and not Game.cena and j.livre() and not _falta().is_empty(): a.pega(14.0)
	if e.estado == "sopra": _fala(p, "sopro")
	var d := "" if Game.cena else "Bata agora" if luz else "Atire no lampião apagado"
	if d != _dica:
		_dica = d
		if d == "": hud.tira_dica()
		else: hud.dica("atacar", d)
	var f := _falta(); if luz or f.is_empty(): m.guia = Vector3.INF; m.pede_golpe = false; return
	f.sort_custom(func(x: Node3D, y: Node3D) -> bool: return absf(x.global_position.x - e.global_position.x) < absf(y.global_position.x - e.global_position.x)); var g: Vector3 = f[0].global_position; var s := -1.0 if j.global_position.x < g.x else 1.0; var gx := clampf(g.x + s * 1.3, j.limite.x + 0.5, j.limite.y - 0.5); m.guia = Vector3(gx, chao(gx), 0.0); m.pede_golpe = signf(g.x - j.global_position.x) == j.lado or absf(g.x - j.global_position.x) < 1.6

func _falta() -> Array: return _raios.keys().map(func(i: String) -> Node3D: return l[i]).filter(func(q: Node3D) -> bool: return q.estado != "acesa")
func _fala(p: Dictionary, k: String, sempre := false) -> void:
	if not p.falas.has(k) or _disse.has(k) and not sempre: return
	_disse[k] = true; hud.voz.ja(p.falas[k][0], p.falas[k][1])

func _acendeu(q: Node3D, p: Dictionary) -> void:
	if not is_instance_valid(e) or not e.vivo() or not m.em_luta or absf(e.global_position.x - q.global_position.x) > float(p.raio): return
	e.assusta(); _fala(p, "susto"); hud.palavras.diz("na luz!", e.centro() + Vector3(0, 1.3, 0.2), Color("ffd873"), 46)
