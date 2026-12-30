class_name FingerPaint
extends Control
## A mão do jogador pinta a folha inteira: por onde o pincel passa, a pintura aparece. Basta um pedaço, o resto se completa sozinho.
## Só guarda onde já foi pintado (`tinta`, um mapa pequeno); quem mostra a imagem é o painel, com o shader ui_painel.

signal pronto
const W := 96
const H := 54
const BASTA := 0.52                             # pintou isto da folha: o resto vem junto
const NOTAS := [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24]
var ativo := false
var quanto := 0.0                               # 0 a 1
var tinta: ImageTexture
var cores: Array = []                           # os pingos levam as cores da pintura
var margem := Vector4(20, 14, 20, 14)
var area := Rect2()                             # o pedaço da tela que é o papel (vazio = a tela inteira)
var basta := BASTA
var raio := 0.185                               # do pincel, em alturas do papel
var ferramenta := "pincel_grande"               # o que segue o dedo
var pede := "pinte"
var som := "completo"
var _m := PackedByteArray()
var _img: Image
var _n := 0
var _mudou := false
var _dedo := -2                                 # -2 ninguém, -1 mouse, 0 ou mais = dedo na tela
var _p := Vector2.ZERO                          # onde o pincel está
var _v := Vector2.ZERO
var _px := 0.0
var _toques := 0
var _so := 0.0                                  # segundos em que o pincel ainda anda sem ninguém (mostrando como é, ou ajudando quem só toca)
var _s := 0.0                                   # até onde ele foi no caminho que sabe de cor, 0 a 1
var _parado := 0.0
var _som := 0.0
var _nota := 0
var _pingos: Array[Dictionary] = []
var _alfa := 0.0
var _dica: Control
var _ensina := 0.0

func _init() -> void:
	UiKit.cheio(self); mouse_filter = Control.MOUSE_FILTER_IGNORE; _m.resize(W * H); _img = Image.create_from_data(W, H, false, Image.FORMAT_L8, _m); tinta = ImageTexture.create_from_image(_img)

## Folha nova. `mostra`: a primeira vez, o pincel dá uma pincelada sozinho para ensinar.
func comeca(tintas: Array, mostra := false, sozinho := false) -> void:
	_m.fill(0); _n = 0; quanto = 0.0; _mudou = true; cores = tintas.map(func(c: String) -> Color: return Color(c)); ativo = true; visible = true; _toques = 0; _s = 0.0; _parado = 0.0; _nota = 0; _v = Vector2.ZERO; _so = 9.0 if sozinho else 0.55 if mostra else 0.0; _p = guia(0.0); _ensina = 0.0; _tira_dica()
	if mostra: _poe_dica()

func acaba() -> void: ativo = false; _tira_dica()

func _basta() -> float: return basta * (0.74 if Game.suave() else 1.0)
func _papel() -> Rect2: return area if area.size.x > 1.0 else Rect2(Vector2.ZERO, size)

## O caminho de quem pinta tudo: três passadas, de lado a lado.
func guia(s: float) -> Vector2:
	s = clampf(s, 0.0, 1.0) * 3.0; var i := mini(int(s), 2); var u := s - i; var a: float = [0.27, 0.54, 0.76][i]; var b: float = [0.36, 0.60, 0.80][i]
	var c := _papel(); var q := Vector2(lerpf(0.10, 0.90, u) if i % 2 == 0 else lerpf(0.90, 0.10, u), lerpf(a, b, u) + 0.05 * sin(u * 9.0)); return c.position + c.size * (q if c.size.x > c.size.y * 0.8 else Vector2(q.y, q.x))

# ---------------------------------------------------------------- a mão
func _input(e: InputEvent) -> void:
	if not ativo or not is_visible_in_tree(): return
	if e is InputEventScreenTouch:
		if e.pressed and _dedo == -2: _pega(e.index, e.position)
		elif not e.pressed and e.index == _dedo: _larga()
	elif e is InputEventScreenDrag:
		if _dedo == -2: _pega(e.index, e.position - e.relative)
		if e.index == _dedo: _vai(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed: _pega(-1, e.position)
		elif _dedo == -1: _larga()
	elif e is InputEventMouseMotion and e.device != InputEvent.DEVICE_ID_EMULATION:
		if _dedo == -2 and e.button_mask & MOUSE_BUTTON_MASK_LEFT: _pega(-1, e.position)
		if _dedo == -1: _vai(e.position)

func _pega(i: int, q: Vector2) -> void: _dedo = i; _px = 0.0; _p = q; _so = 0.0; _parado = 0.0; _passa(q, q); Sound.toca("pena", -7.0, randf_range(0.9, 1.1))

func _larga() -> void:
	_dedo = -2; if _px < 24.0: _toques += 1
	if _toques >= 2: _so = 9.0                                                                     # quem só toca também consegue

func _vai(q: Vector2) -> void: _px += q.distance_to(_p); _passa(_p, q); _v = _v.lerp(q - _p, 0.5); _p = q; _parado = 0.0; _tira_dica()

## Risca de `a` até `b`: guarda no mapa e solta pingos.
func _passa(a: Vector2, b: Vector2) -> void:
	var c := _papel(); if c.size.y < 2.0: return
	a -= c.position; b -= c.position; var r := c.size.y * raio * (1.3 if Game.suave() else 1.0); var e := Vector2(W, H) / c.size; var x0 := clampi(int((minf(a.x, b.x) - r) * e.x), 0, W - 1); var x1 := clampi(int((maxf(a.x, b.x) + r) * e.x) + 1, 0, W - 1); var y0 := clampi(int((minf(a.y, b.y) - r) * e.y), 0, H - 1); var y1 := clampi(int((maxf(a.y, b.y) + r) * e.y) + 1, 0, H - 1); var d := b - a; var l := maxf(d.length_squared(), 0.001)
	for y in range(y0, y1 + 1):
		for x in range(x0, x1 + 1):
			var q := Vector2((x + 0.5) / e.x, (y + 0.5) / e.y); var k := q.distance_to(a + d * clampf((q - a).dot(d) / l, 0.0, 1.0)) / r
			if k >= 1.0: continue
			var v := int(255.0 * minf((1.0 - k) * 2.4, 1.0)); var i := y * W + x
			if v > _m[i]:
				if _m[i] < 128 and v >= 128: _n += 1
				_m[i] = v
	_mudou = true; quanto = float(_n) / (W * H); var passos := int(d.length() / 46.0) + int(randf() < d.length() / 46.0 - int(d.length() / 46.0))
	for i in mini(passos, 4): _pinga(c.position + a.lerp(b, randf()), d.normalized())
	while _nota < NOTAS.size() and quanto > _basta() * (_nota + 1) / float(NOTAS.size()): Sound.toca("nota", -9.0, 0.75 * pow(2.0, NOTAS[_nota] / 12.0)); _nota += 1       # a folha se enche e a nota sobe

func _pinga(q: Vector2, d: Vector2) -> void:
	if _pingos.size() > 46: return
	_pingos.append({"p": q + Vector2(randf_range(-30, 30), randf_range(-30, 30)), "v": d * randf_range(40, 260) + Vector2(randf_range(-140, 140), randf_range(-330, -60)), "r": randf_range(3.0, 11.0), "t": 0.0, "c": cores.pick_random() if not cores.is_empty() else UiKit.TINTA})

# ---------------------------------------------------------------- ensinar e ajudar
func _poe_dica() -> void:
	_tira_dica(); var t := ("Passe o dedo e " if Game.toque else ("Segure o direcional e " if Game.controle else "Segure o botão do mouse e ")) + pede; var f := UiKit.fonte("titulo"); var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 34).x + 150.0
	_dica = Control.new(); _dica.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(_dica); var x := size.x / 2.0 - w / 2.0; var y := margem.y + 18.0; _dica.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), Rect2(x, y, w, 84))); _dica.add_child(UiKit.figura(UiKit.icone("mao" if Game.toque else "pincel"), Rect2(x + 28, y + 16, 52, 52), Color("2450b8"))); var l := UiKit.rotulo(t, 34, UiKit.TINTA, "titulo"); l.position = Vector2(x + 98, y + 18); _dica.add_child(l)
	_dica.modulate.a = 0.0; create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS).tween_property(_dica, "modulate:a", 1.0, 0.25)

func _tira_dica() -> void:
	if _dica == null: return
	var d := _dica; _dica = null; var tw := create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS); tw.tween_interval(0.4); tw.tween_property(d, "modulate:a", 0.0, 0.3); tw.tween_callback(d.queue_free)

func _process(dt: float) -> void:
	if not visible: return
	dt = minf(dt, 0.05); _alfa = move_toward(_alfa, 1.0 if ativo else 0.0, dt * 4.0); if _alfa <= 0.0 and _pingos.is_empty(): visible = false
	if ativo:
		_parado += dt; var tecla := Game.direcao().length() > 0.3 and _dedo == -2 or Input.is_action_pressed("atacar") and not Game.toque and _dedo == -2 or Input.is_action_pressed("pular"); if tecla: _so = maxf(_so, 0.08); _parado = 0.0; _tira_dica()
		if _parado > 3.2 and _dedo == -2: _parado = 0.0; _so = 0.6; if _dica == null: _poe_dica()          # ninguém pintou: o pincel mostra mais um pouco
		if _so > 0.0 and _dedo == -2:
			_so -= dt; _s = minf(_s + dt * 0.62, 1.0); var q := guia(_s); _passa(_p, q); _v = _v.lerp(q - _p, 0.4); _p = q
		_som -= dt; if _v.length() > 5.0 and _som <= 0.0: _som = 0.24; Sound.toca("pena", -10.0 + minf(_v.length() * 0.06, 5.0), randf_range(0.85, 1.15))
		_v = _v.lerp(Vector2.ZERO, minf(dt * 6.0, 1.0))
		if quanto >= _basta() or _s >= 1.0: acaba(); Sound.toca(som, -5.0); pronto.emit()
	if _mudou: _mudou = false; _img.set_data(W, H, false, Image.FORMAT_L8, _m); tinta.update(_img)
	for i in range(_pingos.size() - 1, -1, -1):
		var g := _pingos[i]; g.t += dt; g.v.y += 900.0 * dt; g.p += g.v * dt; if g.t > 0.7: _pingos.remove_at(i)
	queue_redraw()

func _draw() -> void:
	for g in _pingos: draw_circle(g.p, float(g.r) * (1.0 - smoothstep(0.35, 0.7, float(g.t))), g.c)
	if _alfa <= 0.0: return
	var tam := size.y * 0.30; var gira := clampf(_v.x * 0.012, -0.5, 0.5); var tx := UiKit.icone(ferramenta)               # a ponta do pincel fica em cima do dedo
	if tx == null: return
	draw_set_transform(_p, gira, Vector2.ONE); draw_texture_rect(tx, Rect2(Vector2(-0.06, -0.97) * tam, Vector2.ONE * tam), false, Color(1, 1, 1, _alfa)); draw_set_transform(Vector2.ZERO)
