extends HandPick
## Sombra para três (pedido do capítulo 10): o jogador escolhe quem recebe sombra primeiro e desenha o toldo do formato que quiser. A folha deita, e a sombra no chão sai igual ao desenho.
## Ninguém erra: se o desenho não cobre quem está embaixo, ele continua de onde parou; na terceira vez a Tinta fecha a beirada.
## passo: {antes, escolhe: [quem, texto], desenha: [quem, texto], falta: [[quem, texto]...], formas: {comprido, pequeno, enorme, solto, redondo: [quem, texto]}, cada: [[quem, texto] de cada um], fim: falas}
const GUIA := Color("fff0b8")
var _mesa: Mesa
var _disse := {}

func _cena(p: Dictionary) -> void:
	var v: PaperThree = m.pedidos.vivo("paper_three"); com_dedo(); hud.cala(); Game.combate.gotas.visible = false; m.entra_cena(); for q: String in m.gente: BookShelf.simples(m.gente[q], 0.3)
	var o := Vector3(60.4, chao(60.4), 0); await j.vai_para(Vector3(58.8, 0, 1.7), 3.0); j.vira(o + Vector3(0, 0, -2)); cam.cena(o + Vector3(0, 2.6, 10.6), o + Vector3(0, 1.2, -1.0), 1.0, 42.0); await falas(p.antes); hud.cala(); m._em_cena = false; Game.cena = false; m.montado = true; var feitos: Array = []; var falta := [0, 1, 2]; var guarda: Array = []
	while not falta.is_empty():
		cam.cena(o + Vector3(0, 2.6, 10.6), o + Vector3(0, 1.4, -1.0), 0.8, 42.0); var i: int = falta[0]
		if falta.size() > 1:
			if feitos.is_empty(): hud.voz.ja(p.escolhe[0], p.escolhe[1])
			hud.objetivo("Quem recebe sombra agora?"); hud.dica("atacar", "Toque em um deles" if Game.toque else "Direção escolhe, ataque confirma"); var seta := HammerBeat.fita(PackedVector2Array([Vector2(-0.22, 0.24), Vector2(0, 0), Vector2(0.22, 0.24)]), 0.10, 1.0, 0.0, GUIA); Game.nivel.add_child(seta)
			var marca := func(k: int) -> void: seta.global_position = v.cabeca(falta[k]) + Vector3(0, 0.45, 0.2)
			await seg(0.4); var q := await escolhe(falta.map(func(k: int) -> Vector3: return v.cabeca(k) - Vector3(0, 0.6, 0)), marca, falta.size() - 1); i = falta[q]; seta.queue_free(); hud.tira_dica(); Sound.toca("premio", -8.0)
		await _toldo(v, i, p, feitos.size()); falta.erase(i); feitos.append(i); guarda.append([i, FreeAwning.para_guardar(v.gente[i].toldo.poligonos)])
	Game.dados.marcas.toldos = guarda; hud.objetivo(""); hud.tira_dica(); m.montado = false; m.entra_cena(); cam.cena(o + Vector3(-0.6, 4.4, 11.4), o + Vector3(0, 1.1, -0.6), 1.2, 44.0); await espera(1.0); await falas(p.fim); hud.cala(); sem_dedo(); Game.combate.gotas.visible = true; cam.volta(0.9)

func _toldo(v: PaperThree, i: int, p: Dictionary, n: int) -> void:
	var g: Dictionary = v.gente[i]; var x: float = g.x; var y := chao(x); hud.objetivo("Desenhe o toldo dele"); cam.cena(Vector3(x, y + 3.5, 7.4), Vector3(x, y + 2.75, -1.0), 0.8, 42.0); await j.vai_para(Vector3(x - 1.75, 0, 1.7), 4.5); j.vira(Vector3(x, 0, 0.0)); var f := v.novo(i); _mesa = Mesa.new(); v.add_child(_mesa); _mesa.global_position = f.global_position + Vector3(0, 0, 0.1); j.corpo.base("pinta_pronto", 0.3); j.corpo.alvo_pena = 1.0
	if n == 0: hud.voz.ja(p.desenha[0], p.desenha[1])
	hud.dica("mover" if not Game.toque else "atacar", "Risque em volta da luz, do jeito que quiser" if Game.toque else "Segure ataque e mova o pincel em volta da luz, ou use o mouse"); var vezes := 0; var pol: Array = []
	while true:
		await _mesa.espera_risco(self, n); pol = FreeAwning.forma(_mesa.riscos); var c := FreeAwning.cobre(pol) if not pol.is_empty() else 0.0
		if c >= 0.72: break
		vezes += 1
		if vezes >= 3: _mesa.riscos.append(Mesa.roda(1.1, 0.8, 0.0)); pol = FreeAwning.forma(_mesa.riscos); hud.voz.ja("tinta", "Deixa comigo a beirada."); await seg(0.5); break
		var q: Array = p.falta[mini(vezes - 1, p.falta.size() - 1)]; hud.voz.ja(q[0], q[1]); Sound.toca("vira", -8.0, 0.8)
	hud.tira_dica(); hud.cala(); f.monta(pol); _mesa.queue_free(); Sound.toca("toldo"); Sound.toca("completo", -4.0); fx.clarao(f.global_position, 3.4, 0.5, 0.9, 1.2); j.corpo.alvo_pena = 0.0; j.corpo.base("comandar", 0.1); await seg(0.5)
	cam.cena(Vector3(x - 0.3, y + 4.6, 7.6), Vector3(x, y + 0.9, -0.7), 1.1, 42.0); var z: float = g.z; var tw := f.create_tween(); tw.tween_method(func(k: float) -> void: f.deita(k, z), 0.0, 1.0, 1.0).set_trans(Tween.TRANS_SINE); await tw.finished; f.prende(z); Sound.toca("toldo", -6.0, 0.8); for s: float in [-0.9, 0.0, 0.9]: fx.respingo(Vector3(x + s, y + 2.6, -0.4), Vector3.DOWN, 1.6, 6, InkFx.AZUL, 0.07, 0.7)
	v.alivia(i); j.corpo.base("loco", 0.3); var d := _como_ficou(pol); if _disse.has(d): d = "cada"
	var l: Array = p.formas[d] if d != "cada" else p.cada[i]; _disse[d] = true; await seg(0.5); hud.voz.ja(l[0], l[1]); await seg(2.0)

func _como_ficou(pol: Array) -> String:
	var r := FreeAwning.caixa(pol); var a := 0.0; for l: PackedVector2Array in pol: a += FreeAwning.area(l)
	if r.size.x > r.size.y * 2.6: return "comprido"
	if a > 4.6: return "enorme"
	if a < 1.7: return "pequeno"
	return "redondo" if a / maxf(r.size.x * r.size.y, 0.1) > 0.66 else "solto"

## Onde se desenha: o dedo ou o mouse direto no ar, ou o pincel levado pela direção com o ataque seguro.
class Mesa extends Node3D:
	var riscos: Array = []
	var _agora := PackedVector2Array()
	var _fitas: Array = []
	var _dedo := -2
	var _ponta := Vector2(-1.3, 0.0)
	var _soltou := 0.0
	var _livro: GreatBrush
	static func roda(a: float, b: float, torto: float) -> PackedVector2Array:
		var l := PackedVector2Array()
		for i in 33: var u := TAU * i / 32.0; l.append(Vector2(a * cos(u) * (1.0 + torto * sin(u * 3.0)), b * sin(u) * (1.0 + torto * cos(u * 5.0))))
		return l
	func _ready() -> void:
		for i in 14:
			var l := PackedVector2Array(); for k in 5: var u := TAU * (i + k * 0.13) / 14.0; l.append(Vector2(cos(u), sin(u)) * FreeAwning.PRECISA)
			var f := HammerBeat.fita(l, 0.05, 1.0, 0.0, Color("fff0b8")); add_child(f)
		_livro = GreatBrush.new(); _livro.esc = 1.1; add_child(_livro); _livro.surge(Game.jogador.corpo.ponta_da_pena()); _livro.normal = Vector3.BACK; _livro.alvo = to_global(Vector3(_ponta.x, _ponta.y, 0.05))
	func _plano(q: Vector2) -> Vector2:
		var c := get_viewport().get_camera_3d(); var o := c.project_ray_origin(q); var d := c.project_ray_normal(q); if absf(d.z) < 0.001: return Vector2.INF
		var w := to_local(o + d * ((global_position.z - o.z) / d.z)); return Vector2(w.x, w.y)
	func _dentro(q: Vector2, folga: float) -> bool: return absf(q.x) < FreeAwning.TAM.x * 0.5 + folga and absf(q.y) < FreeAwning.TAM.y * 0.5 + folga
	func _input(e: InputEvent) -> void:
		var mouse: bool = (e is InputEventMouseButton or e is InputEventMouseMotion) and e.device != InputEvent.DEVICE_ID_EMULATION
		if e is InputEventScreenTouch or mouse and e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
			var k: int = e.index if e is InputEventScreenTouch else -1; var q := _plano(e.position)
			if e.pressed and _dedo == -2 and _dentro(q, 0.35): _dedo = k; _poe(q); get_viewport().set_input_as_handled()      # este dedo desenha: o direcional não o pega
			elif not e.pressed and k == _dedo: _dedo = -2; _fecha(); get_viewport().set_input_as_handled()
		elif e is InputEventScreenDrag and e.index == _dedo or mouse and e is InputEventMouseMotion and _dedo == -1: _poe(_plano(e.position)); get_viewport().set_input_as_handled()
	func _poe(q: Vector2) -> void:
		q = q.clamp(-FreeAwning.TAM * 0.5, FreeAwning.TAM * 0.5); _ponta = q; _livro.alvo = to_global(Vector3(q.x, q.y, 0.05)); _livro.toca = true
		if not _agora.is_empty() and _agora[-1].distance_to(q) < 0.06: return
		if _agora.is_empty(): var f := Risco.new(); add_child(f); f.position.z = 0.02; _fitas.append(f)
		_agora.append(q); if _agora.size() > 2: (_fitas[-1] as Risco).poe(_agora)
		if _agora.size() % 4 == 0: Sound.toca("pena", -7.0, randf_range(0.92, 1.12)); Game.combate.fx.respingo(to_global(Vector3(q.x, q.y, 0.1)), Vector3.BACK, 1.6, 4, InkFx.AZUL, 0.06, 0.5)
	func _fecha() -> void:
		_livro.toca = false; if _agora.size() > 2: riscos.append(_agora); _soltou = 0.001
		_agora = PackedVector2Array()
	## Volta quando ele solta o pincel e não recomeça logo.
	func espera_risco(c: HandPick, n: int) -> void:
		_soltou = 0.0; var t := 0.0
		if c.robo():
			for q in roda([1.15, 1.75, 1.2][n % 3], [0.8, 0.7, 1.05][n % 3], [0.0, 0.05, 0.28][n % 3]): _poe(q); await c.passa()
			_fecha(); return
		while true:
			await c.passa(); t += c.dt(); if _soltou > 0.0: _soltou += c.dt()
			if _soltou > 0.75 and _dedo == -2 and _agora.is_empty(): return
			if _dedo != -2: _soltou = 0.0; continue
			var d := Game.direcao(); if d.length() > 0.2: _poe_solto(_ponta + Vector2(d.x, -d.y) * c.dt() * 2.2)
			if Input.is_action_pressed("atacar"): _soltou = 0.0; _poe(_ponta)
			elif not _agora.is_empty(): _fecha()
	func _poe_solto(q: Vector2) -> void: _ponta = q.clamp(-FreeAwning.TAM * 0.5, FreeAwning.TAM * 0.5); _livro.alvo = to_global(Vector3(_ponta.x, _ponta.y, 0.05))

## O risco de tinta enquanto ele desenha: uma malha só, limpa e refeita.
class Risco extends MeshInstance3D:
	var im := ImmediateMesh.new()
	func _init() -> void: mesh = im; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; extra_cull_margin = 3.0; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("1c49c8"); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt
	func poe(l: PackedVector2Array) -> void:
		im.clear_surfaces(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var n := l.size()
		for i in n: var d := (l[mini(i + 1, n - 1)] - l[maxi(i - 1, 0)]).normalized().orthogonal() * 0.11 * (0.45 + 0.55 * minf(minf(i, n - 1 - i) / 4.0, 1.0)); im.surface_add_vertex(Vector3(l[i].x + d.x, l[i].y + d.y, 0)); im.surface_add_vertex(Vector3(l[i].x - d.x, l[i].y - d.y, 0))
		im.surface_end()
