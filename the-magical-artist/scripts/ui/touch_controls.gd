class_name TouchControls
extends Control
## Comandos na tela: o polegar esquerdo cria o direcional onde tocar; os botões ficam em leque no polegar direito.

const RAIO := 96.0
var margem := Vector4(20, 14, 20, 14)
var cartas: Array[PageCard] = []               # as páginas do canto também são botões
var _dedos := {}                               # dedo -> {tipo, ...}
var _bot := {}                                 # ação -> {c, r, icone, forca}
var _base := Vector2.ZERO
var _ponta := Vector2.ZERO
var _anda := 0.0
var destaque := ""                             # botão que a dica está ensinando
var _t := 0.0
signal apertou_livro
signal soltou_livro(foi_o_dedo: bool)          # falso: uma cena ou outra janela tomou a tela
signal pediu_pausa

var _pintou := {}                             # dedos que estão pintando: não viram direcional enquanto não saírem da tela

func _init() -> void: UiKit.cheio(self)

func arruma() -> void:
	var b := Vector2(size.x - margem.z, size.y - margem.w); var d := Vector2(size.x - margem.z, margem.y)
	_bot = {"atacar": {"c": b + Vector2(-100, -106), "r": 80.0, "icone": "espada"}, "pular": {"c": b + Vector2(-266, -78), "r": 61.0, "icone": "pulo"}, "esquivar": {"c": b + Vector2(-236, -218), "r": 57.0, "icone": "esquiva"}, "defender": {"c": b + Vector2(-86, -270), "r": 60.0, "icone": "escudo"}, "especial": {"c": b + Vector2(-398, -112), "r": 58.0, "icone": "sol"}, "usar": {"c": b + Vector2(-408, -262), "r": 64.0, "icone": "pincel"}, "pausa": {"c": d + Vector2(-40, 40), "r": 38.0, "icone": "pausa"}, "livro": {"c": d + Vector2(-40, 130), "r": 42.0, "icone": "livro"}, "tinteiro": {"c": d + Vector2(-44, 238), "r": 46.0, "icone": "gota"}}
	for a: String in _bot: _bot[a]["p"] = 0.0
	_base = Vector2(margem.x + 150, size.y - margem.w - 150); _ponta = _base

func _ativo() -> bool: return Game.toque and is_visible_in_tree() and not Game.cena and not Game.menu and not get_tree().paused

func solta() -> void:
	for k: int in _dedos: _larga(_dedos[k])
	_dedos.clear(); Game.toque_dir = Vector2.ZERO

## Começou uma cena com o dedo na tela: os botões se soltam, mas o polegar do direcional fica guardado e volta a valer quando ela acaba.
func _descansa() -> void:
	for k: int in _dedos.keys():
		if _dedos[k].tipo == "dir": _dedos[k].parado = true; Game.toque_dir = Vector2.ZERO
		else: _larga(_dedos[k]); _dedos.erase(k)

func _notification(o_que: int) -> void: if o_que == NOTIFICATION_APPLICATION_FOCUS_OUT or o_que == NOTIFICATION_WM_WINDOW_FOCUS_OUT: solta()

func _larga(d: Dictionary, dedo := false) -> void:
	if d.tipo == "botao" and d.acao == "livro": soltou_livro.emit(dedo)
	elif d.tipo == "botao" and d.acao != "pausa": Input.action_release(d.acao)
	elif d.tipo == "pagina": Input.action_release("pagina_%d" % (d.i + 1))
	elif d.tipo == "dir": Game.toque_dir = Vector2.ZERO; _ponta = _base

func _input(e: InputEvent) -> void:
	if not Game.toque or not is_visible_in_tree(): return
	var vale := _ativo(); if e is InputEventScreenTouch: _pintou.erase(e.index)
	if e is InputEventScreenTouch:
		if e.pressed and vale and _comeca(e.index, e.position): get_viewport().set_input_as_handled()
		elif not e.pressed and _dedos.has(e.index):
			_larga(_dedos[e.index], vale); _dedos.erase(e.index)
			if vale: get_viewport().set_input_as_handled()
	elif e is InputEventScreenDrag:
		if not _dedos.has(e.index) and vale and not _pintou.has(e.index): _direcional(e.index, e.position - e.relative)                   # o dedo já estava na tela quando a cena acabou
		if _dedos.has(e.index):
			_dedos[e.index].p = e.position
			if vale: _move(_dedos[e.index], e.position); get_viewport().set_input_as_handled()

func _comeca(i: int, p: Vector2) -> bool:
	for k in cartas.size():
		if cartas[k].visible and cartas[k].get_global_rect().grow(6).has_point(p): _dedos[i] = {"tipo": "pagina", "i": k}; Input.action_press("pagina_%d" % (k + 1)); return true
	var g := Game.hud.cerco.em(p); if g >= 0: Game.hud.cerco.toca(g); _dedos[i] = {"tipo": "portao"}; return true
	var melhor := ""; var nota := 1e9
	for a: String in _bot:
		if not _tem(a): continue
		var d := (p - (_bot[a].c as Vector2)).length() / float(_bot[a].r)
		if d < 1.35 and d < nota: nota = d; melhor = a
	if melhor != "":
		_bot[melhor].p = 1.0; _dedos[i] = {"tipo": "botao", "acao": melhor}
		if melhor == "livro": apertou_livro.emit()
		elif melhor == "pausa": pediu_pausa.emit()
		else: Input.action_press(melhor)
		return true
	return _direcional(i, p)

func _direcional(i: int, p: Vector2) -> bool:
	if p.x > size.x * 0.48 or p.y < size.y * 0.22: return false
	for k: int in _dedos: if _dedos[k].tipo == "dir": return false
	_base = Vector2(clampf(p.x, margem.x + 70, size.x), clampf(p.y, 120, size.y - margem.w - 60)); _ponta = p; _dedos[i] = {"tipo": "dir", "p": p, "parado": false}; _move(_dedos[i], p); return true

func _move(d: Dictionary, p: Vector2) -> void:
	if d.tipo != "dir": return
	var v := p - _base
	if v.length() > RAIO * 1.25: _base = p - v.normalized() * RAIO * 1.25; v = p - _base                      # o centro segue o polegar
	_ponta = _base + v.limit_length(RAIO); v = (v / RAIO).limit_length(1.0); if absf(v.y) < 0.34: v.y = 0.0
	if v.length() < 0.20: v = Vector2.ZERO
	elif absf(v.x) > 0.24: v.x = signf(v.x) * maxf(absf(v.x), 0.72)
	Game.toque_dir = v.limit_length(1.0)

## Um botão só existe quando ele já sabe fazer aquilo.
func _tem(a: String) -> bool:
	match a:
		"especial": return _especial() and not Game.sem_livro
		"livro": return not Game.sem_livro
		"usar": return Game.hud.oferta != ""
		"defender": return Game.dados.arma != ""
		"tinteiro": return "azul" in Game.dados.tinteiros and not (Game.missoes and Game.missoes.mergulho and Game.missoes.mergulho.mar)
	return true

func _especial() -> bool: return Game.dados.especial and Game.jogador != null and Game.jogador.brilho >= 100.0

func _process(dt: float) -> void:
	visible = Game.toque; var g := Game.missoes.rito._gesto if Game.missoes else null; if is_instance_valid(g) and g._dedo >= 0: _pintou[g._dedo] = true
	if not _ativo(): _descansa()
	else:
		for k: int in _dedos:
			if _dedos[k].get("parado", false): _dedos[k].parado = false; _move(_dedos[k], _dedos[k].p)
	modulate.a = move_toward(modulate.a, 1.0 if _ativo() else 0.0, minf(dt / maxf(Engine.time_scale, 0.05), 0.05) * 6.0)
	if modulate.a <= 0.0 or not visible: return
	_t += dt; var mexe := false
	for k: int in _dedos: if _dedos[k].tipo == "dir": mexe = true
	_anda = move_toward(_anda, 1.0 if mexe else 0.0, dt * 7.0)
	if not mexe and _anda <= 0.0: _base = Vector2(margem.x + 150, size.y - margem.w - 150); _ponta = _base
	for a: String in _bot:
		var segura := false
		for k: int in _dedos: if _dedos[k].tipo == "botao" and _dedos[k].acao == a: segura = true
		_bot[a].p = 1.0 if segura else move_toward(float(_bot[a].p), 0.0, dt * 6.0)
	queue_redraw()

func _draw() -> void:
	var enso := UiKit.junta(UiKit.tx("enso_fino.png")); var bola := UiKit.junta(UiKit.tx("botao.png")); var al := 0.34 + 0.46 * _anda; var r := RAIO * 1.28
	UiKit.bola(self, _base, RAIO, Color(UiKit.TINTA, 0.16 + 0.10 * _anda)); draw_texture_rect(enso, Rect2(_base - Vector2.ONE * r, Vector2.ONE * r * 2), false, Color(0.96, 0.93, 0.85, al)); draw_texture_rect(bola, Rect2(_ponta - Vector2.ONE * 46, Vector2.ONE * 92), false, Color(0.96, 0.93, 0.85, al + 0.10)); draw_texture_rect(bola, Rect2(_ponta - Vector2.ONE * 38, Vector2.ONE * 76), false, Color(UiKit.NOITE, al + 0.10))
	var cima: Array = []                                                                      # os desenhos por último: as bolas, todas da mesma figura, saem juntas
	for a: String in _bot:
		var b: Dictionary = _bot[a]; var c: Vector2 = b.c; var rr: float = float(b.r) * (1.0 - 0.08 * float(b.p)); var cor := UiKit.NOITE; var alfa := 0.62
		if not _tem(a): continue
		if a == "tinteiro":
			if a == destaque: draw_arc(c, rr + 10 + 7 * sin(_t * 6.0), 0, TAU, 48, Color("ffe08a"), 7.0, true)
			Inkwell.gota(self, c, rr, _t); continue
		if a == "especial":
			cor = Color("c98a1c"); alfa = 0.95; rr *= 1.0 + 0.05 * sin(_t * 6.0)
		elif a == "usar":
			cor = Color("1e6fd0") if Game.hud.oferta_de == "" else UiKit.PAPEL; alfa = 0.95; rr *= 1.0 + 0.05 * sin(_t * 6.0)
		elif a == "atacar": cor = Color("16308c"); alfa = 0.78
		elif a in ["pausa", "livro"]: alfa = 0.72
		var enche: float = Game.jogador.retoque.fracao() if a == "livro" and Game.jogador else 0.0
		if enche > 0.0: draw_arc(c, rr + 15, 0, TAU, 48, Color(UiKit.TINTA, 0.55), 15.0, true); draw_arc(c, rr + 15, -PI / 2, -PI / 2 + TAU * enche, 48, Color("8fe6ff"), 10.0, true)
		if a == destaque: draw_arc(c, rr + 10 + 7 * sin(_t * 6.0), 0, TAU, 48, Color("ffe08a"), 7.0, true)
		draw_texture_rect(bola, Rect2(c - Vector2.ONE * rr * 1.24, Vector2.ONE * rr * 2.48), false, Color(0.96, 0.93, 0.85, 0.30 + 0.5 * float(b.p))); draw_texture_rect(bola, Rect2(c - Vector2.ONE * rr * 1.15, Vector2.ONE * rr * 2.3), false, Color(cor.lightened(0.25 * float(b.p)), alfa)); var i := rr * (0.62 if a != "atacar" else 0.68)
		if a == "usar" and Game.hud.oferta_de != "": var t: Texture2D = load("res://assets/parchment/%s.png" % Game.hud.oferta_de); var k := rr * 1.52 / maxf(t.get_width(), t.get_height()); cima.append([t, Rect2(c - t.get_size() * k / 2.0, t.get_size() * k), Color.WHITE]); continue
		cima.append([UiKit.junta(UiKit.icone(Hud.icone_de(a) if a == "atacar" else b.icone)), Rect2(c - Vector2.ONE * i, Vector2.ONE * i * 2), Color(UiKit.PAPEL, 0.95)])
	for q: Array in cima: draw_texture_rect(q[0], q[1], false, q[2])
