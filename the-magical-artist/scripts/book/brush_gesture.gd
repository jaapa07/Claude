class_name BrushGesture
extends Node3D
## A pincelada que o jogador faz de verdade: o traço aparece como luz, o dedo (ou o mouse, ou o direcional) segue, e a tinta vai junto.
## Os traços ficam no plano local deste nó: x para a direita, y para cima, em metros. Ninguém erra: longe do traço, a tinta só espera.

signal andou(n: int, u: float)                 # o pincel avançou no traço n (u de 0 a 1)
signal fez(n: int, nota: float)                # traço completo; nota de 0 a 1 pela firmeza da mão

const RAPIDO := 9.0                            # metros por segundo, no máximo, em um desenho de 3 m
var sozinho := false                           # o robô e o "Pular" pintam sem ninguém
var espelho := false                           # o dedo vai para um lado e a tinta para o outro; só o rumo conta, nunca a distância
var larg := 0.32                               # largura da fita de luz
var escala := 1.0                              # 1 = desenho de uns 3 m
var ponta := Vector3.ZERO                      # onde o pincel está (mundo)
var rumo := Vector3.RIGHT                      # para onde ele vai (mundo)
var tocando := false                           # há alguém conduzindo agora
var vel := 0.0                                 # metros por segundo
var _p := PackedVector2Array()
var _s := PackedFloat32Array()
var _total := 1.0
var _quer := 0.0
var _feito := 0.0
var _ativo := false
var _dedo := -2                                # -2 ninguém, -1 mouse, 0 ou mais = dedo na tela
var _fila := PackedVector2Array()
var _ultimo := Vector2.INF
var _px := 0.0
var _t_dedo := 0.0
var _toques := 0
var _ajuda := false                            # quem só toca, sem arrastar, também consegue pintar
var _erro := 0.0
var _preso := 0.0
var _antes := 0.0
var _medidas := 0
var _cometa := 0.0
var _fita := MeshInstance3D.new()
var _mat := WorldLevel.shader("guia")

func _init() -> void:
	_fita.material_override = _mat; _fita.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _fita.extra_cull_margin = 2.0; _fita.visible = false; add_child(_fita)

## Troca as cores da guia (papel claro ou mundo aberto).
func cores(c: Color, l: Color) -> void: _mat.set_shader_parameter("cor", c); _mat.set_shader_parameter("luz", l)

## Deixa um traço pronto e mostra a guia. O pincel já pode ir até o começo.
func prepara(pts: PackedVector2Array) -> void:
	_p = pts; _s = PackedFloat32Array([0.0]); for i in range(1, pts.size()): _s.append(_s[i - 1] + pts[i - 1].distance_to(pts[i]))
	_total = maxf(_s[_s.size() - 1], 0.01); _quer = 0.0; _feito = 0.0; _toques = 0; _ajuda = false; _preso = 0.0; _antes = 0.0; _erro = 0.0; _medidas = 0; _cometa = 0.0; vel = 0.0; _ultimo = Vector2.INF; _monta(); _onde()
	for q: Array in [["total", _total], ["feito", 0.0], ["larg", larg], ["cometa", 0.0], ["anel", 1.0]]: _mat.set_shader_parameter(q[0], q[1])
	_fita.visible = true; create_tween().tween_method(func(v: float) -> void: _mat.set_shader_parameter("mostra", v), 0.0, 1.0, 0.22)

## Entrega o traço ao jogador e espera ele terminar.
func traca(n: int) -> void:
	_ativo = true; _fila.clear()
	while _feito < _total - 0.004 * escala: await get_tree().process_frame; andou.emit(n, clampf(_feito / _total, 0.0, 1.0))
	_ativo = false; tocando = false; vel = 0.0; _fita.visible = false; andou.emit(n, 1.0); fez.emit(n, 1.0 if _medidas == 0 else clampf(1.25 - _erro / _medidas / _folga() * 1.6, 0.0, 1.0))

## Ponto do traço a `s` metros do começo.
func em(s: float) -> Vector2:
	s = clampf(s, 0.0, _total); var i := clampi(_s.bsearch(s) - 1, 0, _p.size() - 2); return _p[i].lerp(_p[i + 1], clampf((s - _s[i]) / maxf(_s[i + 1] - _s[i], 1e-5), 0.0, 1.0))

func _tan(s: float) -> Vector2: var d := em(s + 0.03 * escala) - em(s - 0.03 * escala); return d.normalized() if d.length() > 1e-5 else Vector2.RIGHT

func _onde() -> void: var q := em(_feito); var d := _tan(_feito); ponta = global_transform * Vector3(q.x, q.y, 0.0); rumo = (global_basis * Vector3(d.x, d.y, 0.0)).normalized()

func _monta() -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var m := larg * 0.5; var n := maxi(int(_total / (0.035 * escala)), 16); var antes := _tan(0.0)
	for i in range(-3, n + 4):
		var s := _total * i / n; var q := em(s); var d := antes.lerp(_tan(clampf(s, 0.0, _total)), 0.5).normalized(); if d == Vector2.ZERO: d = _tan(s)
		antes = d
		if i < 0: s = m * i / 3.0; q = _p[0] + _tan(0.0) * s; d = _tan(0.0)
		elif i > n: s = _total + m * (i - n) / 3.0; q = _p[_p.size() - 1] + _tan(_total) * (s - _total); d = _tan(_total)
		var l := Vector2(-d.y, d.x) * m
		for k: float in [-1.0, 1.0]: st.set_uv(Vector2(s, k * 0.5 + 0.5)); st.set_normal(Vector3.BACK); st.add_vertex(Vector3(q.x + l.x * k, q.y + l.y * k, 0.0))
	_fita.mesh = st.commit()

# ---------------------------------------------------------------- a mão do jogador
func _input(e: InputEvent) -> void:
	if not _ativo or sozinho: return
	if e is InputEventScreenTouch:
		if e.pressed and _dedo == -2: _pega(e.index, e.position)
		elif not e.pressed and e.index == _dedo: _larga()
	elif e is InputEventScreenDrag:
		if _dedo == -2: _pega(e.index, e.position - e.relative)                                 # o dedo já estava na tela
		if e.index == _dedo: _px += e.relative.length(); _fila.append(e.position)
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION:
		if e.pressed: _pega(-1, e.position)
		elif _dedo == -1: _larga()
	elif e is InputEventMouseMotion and e.device != InputEvent.DEVICE_ID_EMULATION:
		if _dedo == -2 and e.button_mask & MOUSE_BUTTON_MASK_LEFT: _pega(-1, e.position)
		if _dedo == -1: _px += e.relative.length(); _fila.append(e.position)

func _pega(i: int, p: Vector2) -> void: _dedo = i; _px = 0.0; _t_dedo = 0.0; _ultimo = Vector2.INF; _fila.append(p)

func _larga() -> void:
	_dedo = -2; _ultimo = Vector2.INF
	if _px < 22.0 and _t_dedo < 0.35: _toques += 1; if _toques >= 2: _ajuda = true
	if _quer > _total * Game.mao(0.70, 0.88, 0.96): _quer = _total                                                     # faltava um dedinho

func _no_plano(q: Vector2) -> Vector2:
	var cam := get_viewport().get_camera_3d(); if cam == null: return Vector2.INF
	var inv := global_transform.affine_inverse(); var o := inv * cam.project_ray_origin(q); var d := inv.basis * cam.project_ray_normal(q)
	if absf(d.z) < 1e-4: return Vector2.INF
	var p := o - d * (o.z / d.z); return Vector2(p.x, p.y)

## Quanto o dedo pode passar longe do traço: 13% da altura da tela (22% com o pincel suave, 8% com o mouse), em metros do desenho.
func _folga() -> float:
	var cam := get_viewport().get_camera_3d(); if cam == null: return 0.4 * escala
	var c := global_transform * Vector3(em(_quer).x, em(_quer).y, 0.0); var px := cam.unproject_position(c).distance_to(cam.unproject_position(c + cam.global_basis.y)); return Game.mao(0.22, 0.135, 0.08) * get_viewport().get_visible_rect().size.y / maxf(px, 1.0)

func _segue(q: Vector2, folga: float) -> void:
	var l := _no_plano(q); if l == Vector2.INF: return
	var melhor := INF; var onde := _quer; var a := _quer; var fim := minf(_quer + maxf(0.75 * escala, folga * 1.5), _total); var passo := 0.02 * escala
	while a <= fim + passo:
		var d := em(a).distance_to(l) + (a - _quer) * 0.05
		if d < melhor: melhor = d; onde = minf(a, _total)
		a += passo
	if melhor < folga: _quer = onde; _erro += melhor; _medidas += 1; tocando = true

## No espelho: cada pedaço de risco do dedo, com o lado trocado, empurra a tinta se vai mais ou menos no sentido do traço (até uns 70 graus). Riscar torto só demora mais.
func _ao_contrario() -> void:
	for q in _fila:
		if _ultimo != Vector2.INF:
			var p := _no_plano(_ultimo); var n := _no_plano(q); var d := (n - p) * Vector2(-1, 1)
			if d.length() > 1e-4 and d.length() < 9.0: var a := d.normalized().dot(_tan(_quer)); if a > 0.34: _quer = minf(_quer + d.length() * lerpf(0.75, 1.15, a), _total); _medidas += 1; _erro += (1.0 - a) * _folga() * 0.4; tocando = true
		_ultimo = q
	_fila.clear(); if _quer > _total * 0.90: _quer = _total

## Pincel suave: o dedo pode riscar em qualquer canto da tela, sem tapar o desenho. Vale o quanto ele andou no sentido do traço.
func _de_longe(a: Vector2, b: Vector2) -> void:
	var p := _no_plano(a); var q := _no_plano(b); if p == Vector2.INF or q == Vector2.INF: return
	var d := q - p; var k := d.dot(_tan(_quer)); if k > d.length() * 0.3: _quer = minf(_quer + k * 1.1, _total); tocando = true

func _process(dt: float) -> void:
	if not _fita.visible and not _ativo: return
	dt = minf(dt, 0.05); _t_dedo += dt; var folga := _folga() if _ativo else 1.0; var suave := Game.suave(); tocando = tocando and _dedo != -2
	if _ativo:
		if sozinho: _quer = minf(_quer + dt * 4.6 * escala, _total)
		elif _ajuda: _quer = minf(_quer + dt * 2.6 * escala, _total)
		if espelho: _ao_contrario()
		for q in _fila:
			var ia := _quer; var de := _ultimo
			if _ultimo != Vector2.INF:                                                      # um risco rápido chega em poucos pontos: preenche o meio
				var n := clampi(int(_ultimo.distance_to(q) / 26.0), 0, 24)
				for i in n: _segue(_ultimo.lerp(q, float(i + 1) / (n + 1)), folga)
			_segue(q, folga); _ultimo = q
			if suave and _quer - ia < 0.001 * escala and de != Vector2.INF: _de_longe(de, q)
		_fila.clear(); if suave and not sozinho and _quer > _total * 0.92: _quer = _total
		_preso = 0.0 if _dedo == -2 or _quer > _antes else _preso + dt; _antes = _quer; if (suave or espelho) and _preso > (2.5 if suave else 3.5): _ajuda = true      # o dedo está ali e a tinta não anda: ela termina sozinha
		if _dedo != -1 and not sozinho:                                                   # teclado e controle: apontar no sentido do traço, ou segurar um botão
			var d := Game.direcao() * Vector2(-1 if espelho else 1, -1); var k := 0.0
			if d.length() > 0.3: var a := d.normalized().dot(_tan(_quer)); k = 0.45 + 0.55 * a if a > 0.2 else 0.0
			elif not Game.toque and (Input.is_action_pressed("atacar") or Input.is_action_pressed("usar") or Input.is_action_pressed("pular")): k = 0.8
			if k > 0.0: _quer = minf(_quer + dt * 2.7 * k * escala, _total); tocando = true
	var antes := _feito; _feito = minf(_feito + minf((_quer - _feito) * (1.0 - exp(-dt * 22.0)) + 0.02 * dt * float(_quer > _feito), RAPIDO * escala * dt), _quer); if _quer - _feito < 0.003 * escala: _feito = _quer
	vel = lerpf(vel, (_feito - antes) / maxf(dt, 0.001), 1.0 - exp(-dt * 14.0)); _onde(); _cometa += dt * (1.9 * escala + _total * 0.25); if _cometa > _total + 0.9 * larg: _cometa = _feito
	_mat.set_shader_parameter("feito", _feito); _mat.set_shader_parameter("cometa", _cometa if not tocando else -9.0); _mat.set_shader_parameter("anel", 0.0 if tocando or sozinho else 1.0)
