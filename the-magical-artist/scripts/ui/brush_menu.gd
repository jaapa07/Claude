class_name BrushMenu
extends Control
## Lista de opções: a escolhida ganha uma pincelada por trás. Teclado, controle, mouse e toque.

signal escolheu(id: String)
signal ajustou(id: String, valor: float)
var itens: Array = []                          # {id, texto, valor? (barra) ou escolhas? e qual? (lista de nomes)}
var alt := 74.0
var larg := 520.0
var ativo := true
var letra := 42
var cor := UiKit.PAPEL
var _i := 0
var _nos: Array[Label] = []
var _barras := {}
var _qual := {}                                # a escolha escrita à direita
var _faixa := UiKit.figura(null, Rect2())
var _y := 0.0

## As linhas de ajuste, iguais no início e na pausa.
static func ajustes() -> Array:
	return [{"id": "musica", "texto": "Música", "valor": Game.opcoes.musica}, {"id": "efeitos", "texto": "Efeitos", "valor": Game.opcoes.efeitos}, {"id": "visual", "texto": "Visual", "escolhas": ["Automático", "Leve", "Equilibrado", "Bonito"], "qual": int(Game.opcoes.visual)}, {"id": "pincel", "texto": "Pincel", "escolhas": ["Firme", "Suave"], "qual": int(Game.suave())}]

func _init(lista: Array, l := 520.0, a := 74.0, t := 42) -> void:
	itens = lista; larg = l; alt = a; letra = t; mouse_filter = Control.MOUSE_FILTER_IGNORE; size = Vector2(larg, alt * itens.size()); process_mode = Node.PROCESS_MODE_ALWAYS; _faixa.texture = UiKit.tx("faixa.png"); _faixa.size = Vector2(larg + 60, alt * 1.08); _faixa.modulate = Color("1f4fd0"); add_child(_faixa)
	for i in itens.size():
		var n := UiKit.rotulo(itens[i].texto, letra, cor, "titulo", 10); n.position = Vector2(28, i * alt + (alt - letra * 1.45) / 2); add_child(n); _nos.append(n)
		if itens[i].has("valor"): var b := BrushBar.new(Vector2(larg * 0.42, 28), Color("173fc4"), Color("4fb4ff"), "barra_fina.png"); b.position = Vector2(larg * 0.52, i * alt + alt / 2 - 14); b.poe(itens[i].valor, true); add_child(b); _barras[i] = b
		elif itens[i].has("escolhas"): var e := UiKit.rotulo("", letra, Color("8fd0ff"), "titulo", 10); e.position = Vector2(larg * 0.52, n.position.y); add_child(e); _qual[i] = e; _escreve(i)
	_y = 0.0; _marca(0, true)

func _marca(i: int, calado := false) -> void:
	if i == _i and not calado: return
	_i = i; if not calado: Sound.toca("vira", -10.0, 1.2)

func _retangulo(i: int) -> Rect2: return Rect2(-20, i * alt, larg + 50, alt)

func _em(p: Vector2) -> int:
	var q := get_global_transform().affine_inverse() * p
	for i in itens.size(): if _retangulo(i).has_point(q): return i
	return -1

func _muda(i: int, v: float) -> void: itens[i].valor = clampf(v, 0.0, 1.0); (_barras[i] as BrushBar).poe(itens[i].valor, true); ajustou.emit(itens[i].id, itens[i].valor); Sound.toca("vira", -6.0)

func _escreve(i: int) -> void: (_qual[i] as Label).text = str(itens[i].escolhas[int(itens[i].qual)])
func _troca(i: int, d: int) -> void: itens[i].qual = posmod(int(itens[i].qual) + d, (itens[i].escolhas as Array).size()); _escreve(i); ajustou.emit(itens[i].id, float(itens[i].qual)); Sound.toca("vira", -6.0)

func _aperta(i: int, p := Vector2.INF) -> void:
	_marca(i)
	if itens[i].has("escolhas"): _troca(i, 1); return
	if itens[i].has("valor"):
		if p.is_finite(): var q := get_global_transform().affine_inverse() * p; _muda(i, snappedf((q.x - larg * 0.52) / (larg * 0.42), 0.1))
		else: _muda(i, 0.0 if float(itens[i].valor) >= 0.99 else float(itens[i].valor) + 0.1)
		return
	Sound.toca("traco", -4.0); escolheu.emit(itens[i].id)

func _input(e: InputEvent) -> void:
	if not ativo or not is_visible_in_tree(): return
	if e is InputEventMouseMotion:
		var i := _em(e.position)
		if i >= 0 and e.device != InputEvent.DEVICE_ID_EMULATION: _marca(i)
	elif e is InputEventMouseButton or e is InputEventScreenTouch:
		if not e.pressed or (e is InputEventMouseButton and (e.device == InputEvent.DEVICE_ID_EMULATION or e.button_index != MOUSE_BUTTON_LEFT)): return
		var i := _em(e.position); if i >= 0: get_viewport().set_input_as_handled(); _aperta(i, e.position)
	elif e.is_action_pressed("frente"): get_viewport().set_input_as_handled(); _marca((_i + 1) % itens.size())
	elif e.is_action_pressed("fundo"): get_viewport().set_input_as_handled(); _marca((_i + itens.size() - 1) % itens.size())
	elif itens[_i].has("valor") and (e.is_action_pressed("direita") or e.is_action_pressed("esquerda")): get_viewport().set_input_as_handled(); _muda(_i, float(itens[_i].valor) + (0.1 if e.is_action_pressed("direita") else -0.1))
	elif itens[_i].has("escolhas") and (e.is_action_pressed("direita") or e.is_action_pressed("esquerda")): get_viewport().set_input_as_handled(); _troca(_i, 1 if e.is_action_pressed("direita") else -1)
	elif e.is_action_pressed("usar") or e.is_action_pressed("pular"): get_viewport().set_input_as_handled(); _aperta(_i)

func _process(dt: float) -> void:
	dt = minf(dt, 0.05); _y = lerpf(_y, _i * alt, 1.0 - exp(-dt * 18.0)); _faixa.position = Vector2(-26, _y - alt * 0.04)
	for i in _nos.size(): _nos[i].position.x = lerpf(_nos[i].position.x, 40.0 if i == _i else 28.0, 1.0 - exp(-dt * 14.0)); _nos[i].modulate.a = lerpf(_nos[i].modulate.a, 1.0 if i == _i else 0.86, 1.0 - exp(-dt * 14.0))
