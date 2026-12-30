class_name MapSheet
extends Control
## O mapa da serra, aberto na metade de baixo da tela. O jogador risca com o dedo e cada pedaço do traço nasce na montanha, em cima.
## O desenho do papel é feito com o relevo de verdade da fase: nada aqui é pintado à mão. Ninguém erra: longe do possível, a tinta só espera.

const PEGA := 190.0                            # de que distância da ponta o dedo já pega a pena
const NANQUIM := Color("252348")
const AZUL := Color("1f5fe0")
const OURO := Color("d99a2b")
static var _um: MapSheet
static var viva: MapSheet                      # o que está pedindo um traço agora (o robô olha aqui)
var w: MapWork
var ativo := false
var sozinho := false
var fica := false                              # a cena quer o papel aberto depois do traço
var papel := Rect2()
var folha := Rect2()
var pegas := []                                # gotas em que o traço passou
var _tela := Control.new()                     # o que muda a cada quadro
var _x0 := 0.0
var _y0 := 0.0
var _k := 30.0                                 # pontos por metro
var _i := 0                                    # até que altura o traço chegou
var _ponta := 0.0                              # onde a pena está, em metros (corre atrás do traço)
var _dedo := -2
var _fila := PackedVector2Array()
var _ultimo := Vector2.INF
var _px := 0.0
var _t_dedo := 0.0
var _toques := 0
var _ajuda := false
var _quieto := 0.0
var _preso := 0.0
var _abre := 0.0
var _t := 0.0
var _som := 0.0
var _brilha := 0.0
var _riscos: Array[Dictionary] = []            # os da outra mão: {p: pontos no mundo, u: 0 a 1}
var _pingos: Array[Dictionary] = []
var _dica: Control
var _falou := {}

static func pega() -> MapSheet:
	if not is_instance_valid(_um): _um = MapSheet.new(); Game.hud.area.add_child(_um); Game.hud.area.move_child(_um, Game.hud.voz.get_index())
	return _um

## Só para olhar um pedaço da serra, sem nada para riscar.
static func vista(de: float, ate: float, ya: float, yb: float) -> MapWork:
	var v := MapWork.new({"id": "vista", "que": "travessia", "de": de, "ate": ate, "vista": true}); v.ya = ya; v.yb = yb; v.hs = PackedFloat32Array([ya, yb]); return v

func _init() -> void:
	UiKit.cheio(self); visible = false; UiKit.cheio(_tela); add_child(_tela); _tela.draw.connect(_desenha_tinta)

# ---------------------------------------------------------------- abrir e fechar
func abre(obra: MapWork) -> void:
	var novo := not visible; if is_instance_valid(w) and w.d.has("vista"): w.free()
	w = obra; _mede(); _i = 0; _ponta = w.de; _riscos.clear(); pegas.clear(); pegas.resize((w.d.get("gotas", []) as Array).size()); pegas.fill(false); _brilha = 0.0; _falou.clear(); visible = true; queue_redraw(); Game.hud.voz.position.y = -0.10 * size.y
	if novo: _abre = 0.0; Sound.toca("papel"); var tw := create_tween(); tw.tween_method(_poe_abre, 0.0, 1.0, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); await tw.finished
	else: Sound.toca("vira", -4.0); await get_tree().create_timer(0.25, false).timeout

func fecha() -> void:
	fica = false; _tira_dica(); if not visible: return
	Sound.toca("papel", -4.0, 0.85); var tw := create_tween(); tw.tween_method(_poe_abre, 1.0, 0.0, 0.32).set_trans(Tween.TRANS_SINE); await tw.finished; visible = false; Game.hud.voz.position.y = 0.0

func _poe_abre(v: float) -> void: _abre = v; pivot_offset = papel.get_center(); scale = Vector2(maxf(v, 0.02), 1.0); position.y = (1.0 - clampf(v, 0.0, 1.0)) * 60.0; modulate.a = clampf(v * 2.5, 0.0, 1.0)

func _mede() -> void:
	var s := Game.hud.area.size; var m := UiKit.margens(s); var h := s.y * 0.50; var larg := minf(s.x - m.x - m.z - 60.0, h * 3.7); papel = Rect2((s.x - larg) / 2.0, s.y - h - 12.0, larg, h); folha = papel.grow_individual(-62, -22, -62, -22)
	var vao := w.ate - w.de; var alto := absf(w.yb - w.ya); _k = minf(folha.size.x / (vao * 1.26 + 2.6), folha.size.y / (alto + (5.4 if w.que != "escada" else 3.6))); _x0 = (w.de + w.ate) / 2.0 - folha.size.x / _k / 2.0; _y0 = (w.ya + w.yb) / 2.0 - folha.size.y / _k * 0.46

func na_folha(x: float, y: float) -> Vector2: return Vector2(folha.position.x + (x - _x0) * _k, folha.end.y - (y - _y0) * _k)
func no_mundo(q: Vector2) -> Vector2: return Vector2(_x0 + (q.x - folha.position.x) / _k, _y0 + (folha.end.y - q.y) / _k)
## Onde um dedo passaria para fazer um bom traço (robô e ajuda).
func guia_tela(u: float) -> Vector2: return get_global_transform() * na_folha(lerpf(w.de, w.ate, u), w.guia(u))

# ---------------------------------------------------------------- o traço
## Espera o jogador riscar da bolinha azul até a dourada. Devolve quanto das gotas ele pegou.
func risca(so := false) -> float:
	sozinho = so; ativo = true; viva = self; _dedo = -2; _fila.clear(); _toques = 0; _ajuda = false; _quieto = 0.0; var n := w.hs.size() - 1; var c := Game.jogador.corpo; c.mix.alvo_corpo = 0.0; c.alvo_pena = 1.0; c.base("pinta_pronto", 0.3); Game.aviso.emit("mapa:" + w.id)
	if "mapa" not in Game.dados.ensinos: Game.dados.ensinos.append("mapa"); _poe_dica()
	while _i < n or _ponta < w.ate - 0.05: await get_tree().process_frame
	ativo = false; viva = null; _dedo = -2; _tira_dica(); c.pincel = Vector3.INF; c.alvo_pena = 0.0; var g := pegas.count(true); var meio := Vector3((w.de + w.ate) / 2.0, w.em((w.de + w.ate) / 2.0) + 1.2, 0.7); if g > 0: Game.combate.gotas.solta(meio, g * 2, false)
	if g == pegas.size() and g > 0 and w.d.get("historia", false): Game.combate.gotas.solta(meio + Vector3(0, 0.5, 0), 1, true)      # traço perfeito numa obra de verdade: uma dourada
	return float(g) / maxf(pegas.size(), 1.0)

func comemora() -> void:
	_brilha = 1.0; if sozinho: return
	var tudo := not pegas.is_empty() and false not in pegas; Game.hud.palavras.diz("Traço perfeito!" if tudo else "Traço firme", Vector3((w.de + w.ate) / 2.0, w.em((w.de + w.ate) / 2.0) + 1.6, 0.4), Color("8fe6ff") if tudo else Color("dfeaff"), 48 if tudo else 38)

## Leva o traço até onde o dedo pede, coluna por coluna: a tinta sobe só o que dá para andar, não entra no chão e não atravessa borrão.
func _leva(alvo: Vector2) -> void:
	var n := w.hs.size() - 1; var k := clampi(roundi((alvo.x - w.de) / MapWork.COL), 0, n); if k <= _i - 2: _i = k; _quieto = 0.0; return
	if k <= _i: return
	var ini := _i; var h0 := w.hs[_i]; var sobe: float = float(MapWork.LADEIRA[w.que]) * MapWork.COL; var livre: bool = w.d.get("livre", false)
	for c in range(_i + 1, k + 1):
		var x := w.de + c * MapWork.COL; var u := float(c) / n; var y := lerpf(h0, alvo.y, float(c - ini) / (k - ini)); y = clampf(y, w.hs[c - 1] - sobe, w.hs[c - 1] + sobe)
		if Game.suave(): y = lerpf(y, w.guia(u), 0.40 * (1.0 - smoothstep(0.8, 2.2, absf(y - w.guia(u))))); y = clampf(y, w.hs[c - 1] - sobe, w.hs[c - 1] + sobe)      # a mão treme, a tinta endireita
		if not livre: y = clampf(y, w.yb - sobe * (n - c), w.yb + sobe * (n - c))
		if w.que == "escada": y = maxf(y, Game.nivel.terreno(minf(x, w.ate - 0.05)))
		if livre: y = clampf(y, w.reta(u) - 1.6, w.reta(u) + 3.2)
		if _no_borrao(x, y): _emperra(x, y); return
		w.hs[c] = y; _i = c; _quieto = 0.0; _confere_gotas(x, y)

func _no_borrao(x: float, y: float) -> bool:
	for b: Array in w.d.get("borroes", []): if Vector2(x - lerpf(w.de, w.ate, b[0]), y - w.reta(b[0]) - float(b[1])).length() < float(b[2]) * (0.78 if Game.suave() else 1.0): return true
	return false

func _emperra(x: float, y: float) -> void:
	if _preso > 0.0: return
	_preso = 0.55; Sound.toca("nega", -6.0); _pinga(na_folha(x, y), 6, NANQUIM); if not _falou.has("borrao"): _falou["borrao"] = true; Game.hud.voz.ja("tinta", "Aí é borrão velho. Dê a volta.")

func _confere_gotas(x: float, y: float) -> void:
	var l: Array = w.d.get("gotas", [])
	for q in l.size():
		var g := gota(q); if pegas[q] or absf(g.x - x) > MapWork.COL or absf(g.y - y) > (1.05 if Game.suave() else 0.62): continue
		pegas[q] = true; Sound.toca("pingo", 0.0, PaintGap.ESCALA[pegas.count(true) % 7]); _pinga(na_folha(g.x, g.y), 9, AZUL)
func gota(q: int) -> Vector2: var u: float = w.d.gotas[q]; return Vector2(lerpf(w.de, w.ate, u), w.guia(u))

## A outra mão: um risco preto atravessa o papel sozinho.
func risco_preto(pontos: Array, seg := 1.2) -> void:
	var r := {"p": pontos, "u": 0.0}; _riscos.append(r); var tw := create_tween(); Sound.toca("arranha", -4.0, 0.7); tw.tween_method(func(v: float) -> void: r.u = v, 0.0, 1.0, seg).set_trans(Tween.TRANS_SINE); await tw.finished; queue_redraw()

# ---------------------------------------------------------------- a mão
func _input(e: InputEvent) -> void:
	if not ativo or sozinho or not visible: return
	if e is InputEventScreenTouch:
		if e.pressed and _dedo == -2: _pega(e.index, e.position)
		elif not e.pressed and e.index == _dedo: _larga()
	elif e is InputEventScreenDrag:
		if e.index == _dedo: _px += e.relative.length(); _fila.append(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed: _pega(-1, e.position)
		elif _dedo == -1: _larga()
	elif e is InputEventMouseMotion and _dedo == -1 and e.device != InputEvent.DEVICE_ID_EMULATION: _px += e.relative.length(); _fila.append(e.position)

func _aqui(p: Vector2) -> Vector2: return get_global_transform().affine_inverse() * p

func _pega(i: int, p: Vector2) -> void:
	var q := na_folha(w.de + _i * MapWork.COL, w.hs[_i]); _tira_dica()
	if _aqui(p).distance_to(q) > PEGA * (1.8 if Game.suave() else 1.0) and _aqui(p).x > q.x: _brilha = 0.6; _quieto = 4.0; _toques += 1; _ajuda = _ajuda or _toques >= 3; return      # longe da ponta: ela pisca e chama
	_t_dedo = 0.0; _px = 0.0; _ultimo = Vector2.INF; _dedo = i; _fila.append(p)

func _larga() -> void:
	_dedo = -2; _ultimo = Vector2.INF
	if _px < 22.0 and _t_dedo < 0.35: _toques += 1; if _toques >= 2: _ajuda = true

func _process(dt: float) -> void:
	if not visible or w == null: return
	dt = minf(dt, 0.05); _t += dt; _t_dedo += dt; _preso = maxf(_preso - dt, 0.0); _brilha = maxf(_brilha - dt * 0.7, 0.0)
	for i in range(_pingos.size() - 1, -1, -1): var g := _pingos[i]; g.t += dt; g.v.y += 700.0 * dt; g.p += g.v * dt; if g.t > 0.6: _pingos.remove_at(i)
	if ativo:
		_quieto += dt; var n := w.hs.size() - 1; var x := w.de + _i * MapWork.COL
		if sozinho or _ajuda: _anda_so(dt, 5.2 if sozinho else 3.0)
		for q in _fila:
			var a := _aqui(q)
			if _ultimo != Vector2.INF: var m := clampi(int(_ultimo.distance_to(a) / 14.0), 0, 30); for i in m: _leva(no_mundo(_ultimo.lerp(a, float(i + 1) / (m + 1))))
			_leva(no_mundo(a)); _ultimo = a
		_fila.clear()
		if _dedo == -2 and not sozinho:                                                    # teclado e controle: o direcional leva a pena
			var d := Game.direcao(); if d.length() > 0.3: _tecla += Vector2(d.x * 4.2, -d.y * 4.2) * dt; _tira_dica()
			elif not Game.toque and (Input.is_action_pressed("atacar") or Input.is_action_pressed("usar")): _anda_so(dt, 3.0)
			if absf(_tecla.x) >= MapWork.COL: _leva(Vector2(x, w.hs[_i]) + _tecla); _tecla = Vector2.ZERO
		if _i >= n - 1 and not w.d.get("livre", false): w.hs[n] = w.yb; _i = n
		elif _i >= n and w.d.get("livre", false): w.yb = w.hs[n]
		x = w.de + _i * MapWork.COL; _ponta = minf(_ponta + dt * 13.0, x) if _ponta < x else maxf(_ponta - dt * 22.0, x); w.nasce_ate(_ponta + (0.6 if _i >= n else 0.0)); var c := Game.jogador.corpo; c.pincel = Vector3(_ponta, w.em(_ponta) + 0.2, 0.8); c.olhar = c.pincel; Game.jogador.vira(c.pincel)
		_som -= dt; if absf(_ponta - x) > 0.05 and _som <= 0.0: _som = 0.15; Sound.toca("pena", -7.0, randf_range(0.9, 1.15))
		if _quieto > 6.0 and _dica == null and _dedo == -2: _poe_dica()
		for u: String in w.d.get("falas", {}): if not _falou.has(u) and (_ponta - w.de) / (w.ate - w.de) >= float(u): _falou[u] = true; Game.hud.voz.ja(w.d.falas[u][0], w.d.falas[u][1])
	_tela.queue_redraw(); if not _riscos.is_empty() and Engine.get_process_frames() % 12 == 0: queue_redraw()

var _tecla := Vector2.ZERO
var _so := 0.0
func _anda_so(dt: float, vel: float) -> void:
	_so += dt * vel
	while _so >= MapWork.COL: _so -= MapWork.COL; var c := mini(_i + 1, w.hs.size() - 1); _leva(Vector2(w.de + c * MapWork.COL, w.guia(float(c) / (w.hs.size() - 1))))

func _pinga(q: Vector2, n: int, cor: Color) -> void: for i in n: _pingos.append({"p": q, "v": Vector2(randf_range(-170, 170), randf_range(-260, -40)), "r": randf_range(3, 9), "t": 0.0, "c": cor})

func _poe_dica() -> void:
	_tira_dica(); var t := "Risque com o dedo, da bolinha azul até a dourada" if Game.toque else ("Leve a pena com o direcional até a bolinha dourada" if Game.controle else "Risque com o mouse, da bolinha azul até a dourada"); var f := UiKit.fonte("titulo"); var l := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 32).x
	_dica = Control.new(); _dica.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_dica); var x := papel.get_center().x - l / 2.0; var y := papel.position.y - 78.0; _dica.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), Rect2(x - 40, y, l + 80, 70))); var r := UiKit.rotulo(t, 32, UiKit.TINTA, "titulo"); r.position = Vector2(x, y + 12); _dica.add_child(r)
func _tira_dica() -> void: if _dica: _dica.queue_free(); _dica = null; _quieto = 0.0

# ---------------------------------------------------------------- o papel: relevo da fase em nanquim
func _ruido(x: float, s := 1.0) -> float: return sin(x * 1.7 * s + 1.0) * 0.5 + sin(x * 3.9 * s + 2.3) * 0.3 + sin(x * 9.1 * s) * 0.2

func _faixa_tinta(pts: PackedVector2Array, alto: float, a: Color, b: Color) -> void:
	for i in pts.size() - 1:
		var p := pts[i]; var q := pts[i + 1]; var fim := folha.end.y + 10.0; if absf(p.x - q.x) < 0.5 or p.y > fim - 12.0 or q.y > fim - 12.0: continue
		draw_polygon(PackedVector2Array([p, q, Vector2(q.x, minf(q.y + alto, fim)), Vector2(p.x, minf(p.y + alto, fim))]), PackedColorArray([a, a, b, b]))

func _draw() -> void:
	if w == null: return
	var b := StyleBoxTexture.new(); b.texture = UiKit.tx("papel_carta.webp"); b.texture_margin_left = 60; b.texture_margin_right = 60; b.texture_margin_top = 40; b.texture_margin_bottom = 40; draw_style_box(b, papel)
	for x: float in [papel.position.x + 6, papel.end.x - 6]:                                       # os rolos de madeira
		draw_rect(Rect2(x - 17, papel.position.y - 16, 34, papel.size.y + 32), Color("3a2140")); draw_rect(Rect2(x - 9, papel.position.y - 16, 7, papel.size.y + 32), Color("6b4260")); for y: float in [papel.position.y - 22, papel.end.y + 8]: draw_rect(Rect2(x - 12, y, 24, 14), Color("d9a441"))
	var branco: bool = w.d.get("branco", false); var limpo := Color(NANQUIM, 0.0)
	if not branco:
		for k in 2:                                                                                  # as montanhas de longe
			var l := PackedVector2Array(); for i in 41: var u := i / 40.0; l.append(Vector2(lerpf(folha.position.x, folha.end.x, u), folha.position.y + folha.size.y * (0.20 + 0.17 * k) - folha.size.y * 0.17 * maxf(_ruido(u * 5.0 + k * 3.7 + w.de), -0.6)))
			_faixa_tinta(l, 90.0, Color(NANQUIM, 0.10 + 0.05 * k), limpo); draw_polyline(l, Color(NANQUIM, 0.16), 2.0, true)
	var x := maxf(_x0, Game.nivel.limites.x); var fim := _x0 + folha.size.x / _k; var trecho := PackedVector2Array()
	while x <= fim + 0.01:
		var bu := Game.nivel.buraco_em(x); var fora := branco and x > w.de + 0.2 and x < fim
		if bu.is_empty() and not fora:
			var p := na_folha(x, Game.nivel.terreno(x)); p.y += _ruido(x * 4.0) * 3.0; trecho.append(p)
			if absf(Game.nivel.terreno(x + 0.25) - Game.nivel.terreno(x)) > 1.0: trecho.append(na_folha(x + 0.12, Game.nivel.terreno(x + 0.25)))
		elif not trecho.is_empty():
			if trecho.size() > 1: _solo(trecho)
			trecho = PackedVector2Array()
		x += 0.25
	if trecho.size() > 1: _solo(trecho)
	for a: Array in Game.nivel._buracos: if not branco and a[0] > _x0 - 4.0 and a[1] < fim + 4.0: _nuvens(Vector2((a[0] + a[1]) / 2.0, Game.nivel.terreno(a[0]) - 2.6), a[1] - a[0])
	_enfeites(fim)
	for f in Game.nivel.feitos:
		if f == w or f.ate < _x0 or f.de > fim: continue
		var p := na_folha(f.de, f.em(f.de))
		for i in range(1, 41):
			var xx := lerpf(f.de, f.ate, i / 40.0); var q := na_folha(xx, f.em(xx))
			if xx > _x0 + 0.3 and xx < fim and not f.caiu(xx) and p.x > folha.position.x: draw_line(p, q, Color(AZUL, 0.75), 7.0, true)
			p = q
	var s := UiKit.tx("selo.png"); if s and not branco: draw_texture_rect(s, Rect2(folha.end.x - 40, folha.position.y + 2, 46, 46), false, Color("2b5fb0"))
	if branco: var f := UiKit.fonte("titulo"); draw_string(f, folha.position + Vector2(folha.size.x * 0.36, 34), "fora do mapa", HORIZONTAL_ALIGNMENT_LEFT, -1, 30, Color(NANQUIM, 0.35))

func _solo(l: PackedVector2Array) -> void:
	_faixa_tinta(l, 120.0, Color(NANQUIM, 0.46), limpa); _faixa_tinta(l, 34.0, Color(NANQUIM, 0.40), limpa); draw_polyline(l, NANQUIM, 6.0, true)
	for i in range(1, l.size() - 1, 3): var h := 16.0 + 22.0 * absf(_ruido(l[i].x * 0.05)); draw_line(l[i] + Vector2(0, 6), l[i] + Vector2(-7, 6 + h), Color(NANQUIM, 0.55), 2.5, true)
	for q: Vector2 in [l[0], l[l.size() - 1]]: if q.x > folha.position.x + 20 and q.x < folha.end.x - 20: draw_line(q, Vector2(q.x + (6 if q == l[0] else -6), folha.end.y), Color(NANQUIM, 0.8), 5.0, true)
const limpa := Color("25234800")

func _nuvens(c: Vector2, larg: float) -> void:
	for i in 5:
		var p := na_folha(c.x + larg * 0.17 * (i - 2), c.y - 0.5 * absf(i - 2.0) + 0.3 * (i % 2)); if p.y > folha.end.y - 6: continue
		for r: float in [22.0, 14.0, 6.0]: draw_arc(p, r, PI, TAU, 14, Color("5a78b8", 0.55), 2.5, true)

## Torii, casas, pinheiros e jizo que existem mesmo naquele lugar.
func _enfeites(fim: float) -> void:
	var c := Color(NANQUIM, 0.8); var branco: bool = w.d.get("branco", false)
	for p: Array in Game.nivel.dados.pecas:
		if p[1] < _x0 + 1.0 or p[1] > fim - 1.0 or p[3] < -14.0 or branco and p[1] > w.de: continue
		var o := na_folha(p[1], Game.nivel.terreno(p[1])); if o.y > folha.end.y - 8: continue
		match p[0]:
			"portico": for s: float in [-1.0, 1.0]: draw_line(o + Vector2(15 * s, 0), o + Vector2(13 * s, -44), Color("b0432f"), 5.0, true); draw_line(o + Vector2(-24, -46), o + Vector2(24, -46), Color("b0432f"), 6.0, true); draw_line(o + Vector2(-17, -34), o + Vector2(17, -34), Color("b0432f"), 4.0, true)
			"pagode", "casa_c", "casa_cha", "casa_a": for k in (3 if p[0] == "pagode" else 1): var y := -16.0 - 22.0 * k; var l := 34.0 - 7.0 * k; draw_rect(Rect2(o + Vector2(-l * 0.5, y), Vector2(l, 16)), Color(c, 0.35)); draw_colored_polygon(PackedVector2Array([o + Vector2(-l, y), o + Vector2(0, y - 15), o + Vector2(l, y)]), c)
			"jizo": draw_circle(o + Vector2(0, -17), 5.0, c); draw_line(o, o + Vector2(0, -12), c, 9.0, true)
	for q: Array in Game.nivel.dados.get("cartoes", []):
		if not String(q[0]).begins_with("pinho") or q[1] < _x0 + 0.8 or q[1] > fim - 0.8 or q[3] < -13.0 or branco and q[1] > w.de: continue
		var o := na_folha(q[1], Game.nivel.terreno(q[1])); if o.y > folha.end.y - 8: continue
		draw_line(o, o + Vector2(3, -34), c, 3.0, true); for k in 3: draw_line(o + Vector2(-15 + 4 * k, -14 - 10 * k), o + Vector2(17 - 4 * k, -17 - 10 * k), c, 5.0, true)

func _desenha_tinta() -> void:
	if w == null: return
	for b: Array in w.d.get("borroes", []):
		var o := na_folha(lerpf(w.de, w.ate, b[0]), w.reta(b[0]) + float(b[1])); var r: float = float(b[2]) * _k; for i in 7: var a := i * 0.9 + 0.4; _tela.draw_circle(o + Vector2(cos(a), sin(a)) * r * 0.52, r * (0.40 + 0.10 * sin(i * 2.7)), Color(NANQUIM, 0.95))
		_tela.draw_circle(o, r * 0.7, NANQUIM); _tela.draw_arc(o, r * (1.05 + 0.03 * sin(_t * 3.0)), 0, TAU, 30, Color(NANQUIM, 0.35 + _preso), 3.0, true)
	for i in (w.d.get("gotas", []) as Array).size():
		if i < pegas.size() and pegas[i]: continue
		var g := gota(i); var q := na_folha(g.x, g.y + 0.06 * sin(_t * 2.4 + i)); _tela.draw_circle(q, 13.0, Color("8fd0ff", 0.55)); _tela.draw_circle(q, 9.0, Color("2f8df0")); _tela.draw_circle(q + Vector2(-3, -3), 3.0, Color.WHITE)
	if not ativo and w.feita or _i > 0:
		var l := PackedVector2Array(); var n := w.hs.size() - 1; for i in n + 1: var x := w.de + i * MapWork.COL; if x <= _ponta + 0.01: l.append(na_folha(x, w.hs[i]))
		if ativo and l.size() > 0: l.append(na_folha(_ponta, w.em(_ponta)))
		if l.size() > 1: _tela.draw_polyline(l, Color("8fd0ff", 0.35 + 0.5 * _brilha), 26.0 + 14.0 * _brilha, true); _tela.draw_polyline(l, Color("123a9e"), 14.0, true); _tela.draw_polyline(l, Color("3f8dff").lerp(Color.WHITE, _brilha), 7.0, true)
	var a := na_folha(w.de + _i * MapWork.COL, w.hs[_i]); var z := na_folha(w.ate, w.yb if not w.d.get("livre", false) else w.guia(1.0)); var p := 0.5 + 0.5 * sin(_t * 4.0)
	if ativo:
		_tela.draw_circle(z, 12.0, OURO); _tela.draw_arc(z, 19.0 + 8.0 * p, 0, TAU, 28, Color(OURO, 0.9 - 0.6 * p), 4.0, true)
		if _dedo == -2: _tela.draw_circle(a, 13.0, AZUL); _tela.draw_arc(a, 20.0 + 12.0 * p, 0, TAU, 28, Color(AZUL, 0.9 - 0.7 * p), 5.0, true)
		if _quieto > 3.5 or _dica: for i in range(_i, w.hs.size(), 2): var u := float(i) / (w.hs.size() - 1); _tela.draw_circle(na_folha(lerpf(w.de, w.ate, u), w.guia(u)), 3.5 + 2.0 * float(absf(fposmod(_t * 0.7, 1.0) - u) < 0.06), Color(AZUL, 0.5))
	for r in _riscos:
		var l := PackedVector2Array(); var pts: Array = r.p; var f: float = r.u * (pts.size() - 1); for i in int(f) + 1: l.append(na_folha(pts[i].x, pts[i].y))
		if f < pts.size() - 1: var q: Vector2 = (pts[int(f)] as Vector2).lerp(pts[int(f) + 1], f - int(f)); l.append(na_folha(q.x, q.y))
		if l.size() > 1: _tela.draw_polyline(l, Color("6a2fa0", 0.45), 30.0, true); _tela.draw_polyline(l, Color("0c0716"), 17.0, true)
		if l.size() > 0 and r.u < 1.0: _tela.draw_circle(l[l.size() - 1], 13.0, Color("0c0716"))
	for g in _pingos: _tela.draw_circle(g.p, float(g.r) * (1.0 - smoothstep(0.3, 0.6, float(g.t))), g.c)
	if ativo: var t := UiKit.icone("pena_grande"); var q := na_folha(_ponta, w.em(_ponta)) + Vector2(sin(_t * 40.0), 0) * _preso * 8.0; if t: _tela.draw_texture_rect(t, Rect2(q + Vector2(-6, -118), Vector2(124, 124)), false)
