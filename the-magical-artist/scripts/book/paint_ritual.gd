class_name PaintRitual
extends Node3D
## O Sakray pinta. O jogador conduz cada pincelada (BrushGesture): a mão dele acompanha, o pincel grande corre no papel e a tinta aparece por onde passa.
## `pinta` é a forma curta, de um toque por pincelada, usada quando a tinta não pode vencer (a casa azul).

signal pincelada(n: int)
const TEMPOS := [[[0.30, 0.80]], [[0.30, 0.78]], [[0.28, 1.04]], [[0.17, 0.29], [0.35, 0.46], [0.53, 0.66]], [[0.38, 1.10], [1.36, 1.66]]]
const FIM := [0.92, 0.92, 1.14, 0.80, 1.80]
const ESPERA := 1.5                             # se ninguém tocar, a mão continua sozinha
const NOTAS := [1.0, 1.125, 1.26, 1.5, 1.68, 2.0]
static var _linhas := {}
var sozinho := false
var calado := false                           # cenas tristes: sem elogio e sem nota
var espelho := false                          # no vidro do capítulo 25 a tinta anda para o outro lado da mão
var cores: Array = []                         # cor e luz da guia, quando o fundo pede outras
var _tracos: Array[InkTrail] = []
var _pediu := false
var _ativa := false
var _pincel: GreatBrush
var _gesto: BrushGesture

func _input(e: InputEvent) -> void:
	if not _ativa: return
	if e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular") or (e is InputEventScreenTouch and e.pressed): _pediu = true

func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

# ---------------------------------------------------------------- o jogador conduz
## As pinceladas de um desenho, de 0 a 1 dentro dele.
static func linhas(nome: String) -> Array:
	if _linhas.is_empty(): _linhas = JSON.parse_string(FileAccess.get_file_as_string("res://data/pinceladas.json"))
	return _linhas.get(nome, [])

## Cada item de `tracos` é um PackedVector2Array em metros, no plano de `plano` (a face é o +Z dele). `leva(u)` recebe o todo, de 0 a 1.
## Devolve a firmeza média da mão, de 0 a 1.
func conduz(livro: String, plano: Node3D, tracos: Array, leva: Callable, escala := 1.0, fica := false) -> float:
	var c := Game.jogador.corpo; c.mix.alvo_corpo = 0.0; c.alvo_livro = 1.0; c.livro.folheia(livro, 3, 0.7); c.livro.esvazia(1.0 if livro == "" else 0.0); c.livro.alvo_luz = 0.45; c.alvo_pena = 1.0; c.base("pinta_pronto", 0.35); c.pincel_meio = _meio(plano, tracos); Sound.toca("livro"); await _espera(0.35)
	var g := BrushGesture.new(); g.sozinho = sozinho; g.espelho = espelho; g.escala = escala; g.larg = 0.34 * escala; plano.add_child(g); _gesto = g; if cores.size() == 2: g.cores(cores[0], cores[1])
	g.position.z = 0.03 * escala; var b := GreatBrush.new(); b.esc = 1.25 * escala; add_child(b); _pincel = b; b.surge(c.ponta_da_pena()); b.normal = plano.global_basis.z.normalized(); Sound.toca("nasce", -6.0, 1.3)
	Game.combate.fx.respingo(c.ponta_da_pena(), Vector3.UP, 2.6, 16, InkFx.AZUL, 0.07, 0.5); var soma := 0.0; var n := tracos.size(); var f: InkTrail = null; var gota := 0.0; var som := 0.0; var fio := 0.0; var est := {"u": 0.0}
	g.andou.connect(func(k: int, u: float) -> void: est.u = u; leva.call((k + u) / n)); g.fez.connect(func(_k: int, nota: float) -> void: est.nota = nota)
	for i in n:
		g.prepara(tracos[i]); b.alvo = g.ponta; c.pincel = g.ponta; c.olhar = g.ponta; Game.aviso.emit("traco:%d/%d" % [i + 1, n]); await _espera(0.10 if sozinho else 0.26)
		pincelada.emit(i); b.toca = true; est.u = 0.0; est.nota = -1.0; g.traca(i); f = InkTrail.new().estilo("tinta"); f.vida = 0.0 if fica else 0.85; f.max_pontos = 220; add_child(f); _tracos.append(f)
		while est.nota < 0.0:
			await get_tree().process_frame; var dt := get_process_delta_time(); b.alvo = g.ponta; b.normal = plano.global_basis.z.normalized(); c.pincel = g.ponta; c.olhar = g.ponta; var v: float = g.vel / escala
			if v > 0.05:
				var lado := g.rumo.cross(b.normal).normalized(); f.ponto(g.ponta, 0.26 * escala * clampf(1.15 - v * 0.09, 0.5, 1.1) * (0.35 + 0.65 * smoothstep(0.0, 0.10, est.u)), clampf(1.1 - v * 0.12, 0.35, 1.0), lado); gota -= dt * (0.5 + v * 0.4); som -= dt; fio -= dt
				if gota <= 0.0: gota = 0.07; Game.combate.fx.respingo(g.ponta + b.normal * 0.05, b.normal * 0.7 - g.rumo + Vector3.UP * 0.5, 1.6 + v * 0.35, 5, InkFx.AZUL, 0.055 * escala, 0.45, 0.6)
				if som <= 0.0: som = 0.17; Sound.toca("pena", -7.0 + minf(v, 5.0) * 0.8, randf_range(0.92, 1.12) + v * 0.03)
				if fio <= 0.0: fio = 0.10; var rb: WeakRef = weakref(b); Game.combate.fx.flui(c.ponta_da_pena(), func() -> Vector3: var q: GreatBrush = rb.get_ref(); return q._p + q.normal * 0.15 if q else c.ponta_da_pena(), 1, 0.30, "luz", 0.030, 0.22)
		b.toca = false; soma += float(est.nota); Sound.toca("nota", -1.0 if not calado else -14.0, NOTAS[i % NOTAS.size()] if not calado else 0.6); Game.combate.fx.clarao(g.ponta + b.normal * 0.1, 1.5 * escala, 0.28, 1.1, 1.2); Game.combate.fx.respingo(g.ponta, b.normal + Vector3.UP * 0.6, 3.6, 18, InkFx.AZUL, 0.09 * escala, 0.7); Game.cam.treme(0.16); c.livro.alvo_luz = 0.45 + 0.12 * (i + 1); _elogia(float(est.nota), g.ponta)
	Game.aviso.emit("traco:"); _gesto = null; g.queue_free(); return soma / maxf(n, 1)

func _meio(plano: Node3D, tracos: Array) -> Vector3:
	var a := Vector2(INF, INF); var b := -a
	for l: PackedVector2Array in tracos:
		for q in l: a = a.min(q); b = b.max(q)
	return plano.global_transform * Vector3((a.x + b.x) / 2.0, (a.y + b.y) / 2.0, 0.0)

func _elogia(nota: float, p: Vector3) -> void:
	if sozinho or calado or Game.hud == null or not "palavras" in Game.hud: return
	Game.hud.palavras.diz("Traço perfeito!" if nota > 0.86 else ("Traço firme" if nota > 0.6 else "Traço feito"), p + Vector3(0, 0.25, 0.1), Color("8fe6ff") if nota > 0.86 else Color("dfeaff"), 46 if nota > 0.86 else 36)

## A mão desce, o pincel grande se desfaz e os traços soltos somem.
func guarda() -> void:
	var c := Game.jogador.corpo; c.alvo_pena = 0.0; c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0; larga_pincel()
	for f in _tracos:
		if is_instance_valid(f): f.some(0.3); get_tree().create_timer(0.5, false).timeout.connect(f.queue_free)
	_tracos.clear()

func larga_pincel() -> void:
	var c := Game.jogador.corpo; c.pincel = Vector3.INF
	if is_instance_valid(_pincel): Game.combate.fx.flui(_pincel._p, func() -> Vector3: return c.livro.centro(), 4, 0.5, "tinta", 0.07, 0.5); _pincel.vai_embora()
	_pincel = null

## Pintura completa em um papiro: o Sakray vai até ele, a câmera se aproxima, o jogador pinta e o desenho fica pronto.
func no_papiro(p: PaintScroll, dist := 2.2, lado_cam := 1.0, recuo := 0.0) -> float:
	var j := Game.jogador; var fr := p.global_basis.z; fr.y = 0.0; fr = fr.normalized(); var dir := Vector3(fr.z, 0, -fr.x) * lado_cam; var chao := Vector3(p.global_position.x, 0, p.global_position.z); var alto := p.tam.y; var esc := alto / 2.9
	var lugar := chao + fr * dist - dir * (p.tam.x * 0.5 + 0.62); lugar.y = Game.nivel.altura(lugar.x); var topo := p.global_position.y + 0.12; var base := minf(topo - alto - 0.1, lugar.y + 0.5); var meio := chao - dir * 0.42 * esc; meio.y = (topo + base) / 2.0 - 0.05
	if recuo <= 0.0: recuo = (topo - base) * 1.80
	var de := chao + fr * recuo + dir * recuo * 0.20; de.y = lugar.y + 1.35 + 0.10 * alto; Game.cam.cena(de, meio, 1.5, 34.0)
	RenderingServer.global_shader_parameter_set("penumbra", 0.0); var tw0 := create_tween(); tw0.tween_method(func(v: float) -> void: RenderingServer.global_shader_parameter_set("penumbra", v), 0.0, 0.34, 1.2)
	await j.vai_para(lugar, 2.6); j.vira(p.ponto(0.5, 0.6)); var solto := p.flutua; p.flutua = false
	if p.aberto < 0.9: await p.desenrola()
	p.esboca(1.0); var tracos: Array = []
	for l: Array in linhas(p.nome):
		var q := PackedVector2Array(); for a: Array in l: var w := p.local(a[0], a[1]); q.append(w)
		tracos.append(q)
	var nota := 1.0
	if tracos.is_empty(): await pinta(p.nome, p.pinta_ate, func(i: int) -> Vector3: return p.ponto([0.25, 0.7, 0.45, 0.3, 0.6][i % 5], [0.3, 0.25, 0.55, 0.75, 0.8][i % 5]))
	else: nota = await conduz(p.nome, p, tracos, p.pinta_ate, clampf(esc, 0.7, 1.6))
	p.pinta_ate(1.1); larga_pincel(); var tw := create_tween(); tw.tween_method(func(v: float) -> void: p.mat.set_shader_parameter("acende", v), 0.0, 1.0, 0.45); Sound.toca("completo"); Game.combate.fx.clarao(p.centro() + fr * 0.3, alto * 1.6, 0.55, 1.0, 1.3); Game.combate.fx.respingo(p.centro(), fr + Vector3.UP * 0.4, 5.0, 26, InkFx.AZUL, 0.12, 0.8); await _espera(0.5); p.flutua = solto; return nota

## Pinta uma pessoa apagada: a tinta sobe dos pés, acende o peito e chega à boca. A câmera já deve estar no lugar.
func na_pessoa(v: Node3D, alto: float, leva: Callable) -> float:
	var o := v.global_position; var n := Game.cam.cam.global_position - o; n.y = 0.0; n = n.normalized(); var plano := Node3D.new(); add_child(plano); plano.global_transform = Transform3D(Basis.looking_at(-n), o + n * 0.45); var a := alto
	var corpo := PackedVector2Array(); var peito := PackedVector2Array(); var voz := PackedVector2Array()
	for i in 41: var u := i / 40.0; corpo.append(Vector2(-0.27 * cos(TAU * 1.05 * u) * (1.0 - 0.45 * u), lerpf(0.03, 0.47, u)) * a)
	for i in 49: var u := i / 48.0; var g := PI * 1.1 - TAU * 1.55 * u; peito.append((Vector2(0.0, 0.55) + Vector2(cos(g), sin(g)) * lerpf(0.20, 0.03, u)) * a)
	for i in 33: var u := i / 32.0; voz.append(Vector2(0.0, 0.56).bezier_interpolate(Vector2(-0.24, 0.62), Vector2(-0.10, 0.82), Vector2(0.17, 0.80), u) * a)
	cores = [Color(0.45, 0.86, 1.0), Color(1.0, 1.0, 1.0)]; var nota := await conduz("", plano, [corpo, peito, voz], leva, clampf(alto / 2.3, 0.45, 0.85)); cores = []; plano.queue_free(); return nota

## Um desenho solto no mundo entra no livro: agora é uma página, e ele pode refazê-lo quando quiser.
func para_o_livro(nome: String, de: Vector3, altura := 1.8) -> void:
	var c := Game.jogador.corpo; var fx := Game.combate.fx; c.mix.alvo_corpo = 0.0; c.alvo_livro = 1.0; c.livro.folheia(nome, 4, 0.7); c.livro.esvazia(1.0); c.livro.alvo_luz = 0.8; c.base("pinta_pronto", 0.3); Sound.toca("livro")
	var d := FlyingDrawing.new(nome, altura); get_parent().add_child(d); d.global_position = de; d.mat.set_shader_parameter("acende", 0.75); var o := Game.jogador.global_position; Game.cam.cena(o + Vector3(1.7, 1.5, 5.0), o + Vector3(0.95, 1.15, 0.0), 0.9, 36.0); await _espera(0.55)
	d.fim_esc = 0.09; Sound.toca("traco"); await d.voa(de, func() -> Vector3: return c.livro.centro() + Vector3(0.0, 0.10, 0.05), 0.95, Vector3(0, 0.8, 0.9), 1.0); d.fim(); Sound.toca("captura"); c.livro.alvo_luz = 1.9; var b := c.livro.centro() + Vector3(0, 0.15, 0.1); fx.clarao(b, 2.6, 0.5, 1.2, 1.4); fx.respingo(b, Vector3.UP, 3.6, 20, InkFx.AZUL, 0.07, 0.7); Game.cam.treme(0.2)
	var tw := create_tween(); tw.tween_method(func(v: float) -> void: c.livro.esvazia(v), 1.0, 0.0, 0.5); await _espera(1.0); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0

## A penumbra do rito vai embora.
func clareia(seg := 0.8) -> void:
	var tw := create_tween(); tw.tween_method(func(v: float) -> void: RenderingServer.global_shader_parameter_set("penumbra", v), 0.34, 0.0, seg)

# ---------------------------------------------------------------- um toque por pincelada
## `leva(u)` recebe o progresso de 0 a 1; `onde(n)` diz para onde voa a tinta da pincelada n.
func pinta(livro: String, leva: Callable, onde: Callable, n := 5) -> void:
	var c := Game.jogador.corpo; c.mix.alvo_corpo = 0.0; c.alvo_livro = 1.0; c.livro.folheia(livro, 3, 0.7); c.livro.alvo_luz = 0.7; c.alvo_pena = 1.0; c.base("pinta_pronto", 0.35); Sound.toca("livro"); _ativa = true; await _espera(0.75)
	for i in n:
		_pediu = false; var t := 0.0; Game.aviso.emit("toque:%d/%d" % [i + 1, n])
		while not _pediu and t < (0.12 if sozinho else ESPERA): await get_tree().process_frame; t += get_process_delta_time()
		pincelada.emit(i); var k := i % 5; if n < 5 and i == n - 1: k = 4
		c.base("pinta_%d" % (k + 1), 0.12); Sound.toca("pena", -2.0, randf_range(0.9, 1.1)); await _traca(k, leva, float(i) / n, float(i + 1) / n, onde.call(i))
	_ativa = false; Game.aviso.emit("toque:"); c.base("pinta_pronto", 0.3)

func _traca(k: int, leva: Callable, de: float, ate: float, alvo: Vector3) -> void:
	var c := Game.jogador.corpo; var t := 0.0; var total := 0.0; for w: Array in TEMPOS[k]: total += w[1] - w[0]
	var feito := 0.0; var f: InkTrail = null; var jan := -1; var gota := 0.0
	while t < float(FIM[k]):
		await get_tree().process_frame; var dt := get_process_delta_time(); t += dt; var dentro := -1
		for i in (TEMPOS[k] as Array).size():
			if t >= TEMPOS[k][i][0] and t <= TEMPOS[k][i][1]: dentro = i
		if dentro >= 0:
			var w: Array = TEMPOS[k][dentro]; var u := (t - float(w[0])) / (float(w[1]) - float(w[0]))
			if dentro != jan: jan = dentro; f = InkTrail.new().estilo("tinta"); f.vida = 0.0; f.max_pontos = 160; add_child(f); _tracos.append(f)
			f.ponto(c.ponta_da_pena(), 0.125 * (0.35 + 0.65 * sin(PI * clampf(u, 0, 1))), 0.9); feito += dt / total; leva.call(lerpf(de, ate, clampf(feito, 0, 1))); gota -= dt
			if gota <= 0.0: gota = 0.085; Game.combate.fx.flui(c.ponta_da_pena(), func() -> Vector3: return alvo + Vector3(randf_range(-.02, .02), 0, 0), 1, 0.42, "tinta", 0.085, 0.45)
		elif f: _recolhe(f, alvo); f = null
	if f: _recolhe(f, alvo)
	leva.call(ate)

## O traço do ar se solta e entra no papel.
func _recolhe(f: InkTrail, alvo: Vector3) -> void:
	var tw := f.create_tween(); tw.tween_interval(0.16); tw.tween_method(func(v: float) -> void: f.atrai(alvo, v), 0.0, 0.32, 0.42).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_callback(f.queue_free)
	f.some(0.75)
